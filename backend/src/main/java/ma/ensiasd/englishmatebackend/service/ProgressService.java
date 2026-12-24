
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;
import ma.ensiasd.englishmatebackend.entity.UnlockedLevel;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@ApplicationScoped
public class ProgressService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    private static final ZoneId TIME_ZONE =
            ZoneId.of("Africa/Casablanca");

    private static final List<String> LEVELS =
            List.of("A1", "A2", "B1", "B2", "C1", "C2");

    // Get all progress information for a user
    @Transactional
    public Map<String, Object> getProgress(Long userId) {

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        LearningProfile profile = user.getLearningProfile();

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Learning profile not found."
            );
        }

        // Current English level
        String currentLevel = profile.getEnglishLevel();

        // Restore missing unlocked levels for existing users
        if (profile.isPlacementTestCompleted()
                && LEVELS.contains(currentLevel)) {

            int currentLevelIndex = LEVELS.indexOf(currentLevel);

            for (int i = 0; i <= currentLevelIndex; i++) {

                String level = LEVELS.get(i);

                Long count = em.createQuery(
                                "SELECT COUNT(ul) FROM UnlockedLevel ul " +
                                        "WHERE ul.user.id = :userId " +
                                        "AND ul.level = :level",
                                Long.class
                        )
                        .setParameter("userId", userId)
                        .setParameter("level", level)
                        .getSingleResult();

                if (count == 0) {
                    UnlockedLevel unlockedLevel = new UnlockedLevel();
                    unlockedLevel.setUser(user);
                    unlockedLevel.setLevel(level);

                    em.persist(unlockedLevel);
                }
            }
        }

        // Unlocked levels
        List<String> unlockedLevels = em.createQuery(
                        "SELECT ul.level FROM UnlockedLevel ul " +
                                "WHERE ul.user.id = :userId ORDER BY ul.id",
                        String.class
                )
                .setParameter("userId", userId)
                .getResultList();

        // Today's practice time
        LocalDate today = LocalDate.now(TIME_ZONE);

        Long todaySeconds = em.createQuery(
                        "SELECT COALESCE(SUM(d.durationSeconds), 0) " +
                                "FROM DailyPracticeTime d " +
                                "WHERE d.user.id = :userId " +
                                "AND d.practiceDate = :today",
                        Long.class
                )
                .setParameter("userId", userId)
                .setParameter("today", today)
                .getSingleResult();

        // Total practice time
        Long totalSeconds = em.createQuery(
                        "SELECT COALESCE(SUM(d.durationSeconds), 0) " +
                                "FROM DailyPracticeTime d " +
                                "WHERE d.user.id = :userId",
                        Long.class
                )
                .setParameter("userId", userId)
                .getSingleResult();

        Map<String, Object> progress = new HashMap<>();

        progress.put("currentLevel", currentLevel);
        progress.put("unlockedLevels", unlockedLevels);
        progress.put("todaySeconds", todaySeconds);
        progress.put("totalSeconds", totalSeconds);

        return progress;
    }
    // Get daily practice history for a specific month
    @Transactional
    public List<Map<String, Object>> getPracticeHistory(
            Long userId,
            int year,
            int month
    ) {
        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Invalid month.");
        }

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(
                startDate.lengthOfMonth()
        );

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        List<Object[]> records = em.createQuery(
                        "SELECT d.practiceDate, d.durationSeconds " +
                                "FROM DailyPracticeTime d " +
                                "WHERE d.user.id = :userId " +
                                "AND d.practiceDate BETWEEN :startDate AND :endDate " +
                                "ORDER BY d.practiceDate",
                        Object[].class
                )
                .setParameter("userId", userId)
                .setParameter("startDate", startDate)
                .setParameter("endDate", endDate)
                .getResultList();

        List<Map<String, Object>> history = new java.util.ArrayList<>();

        for (Object[] record : records) {
            history.add(Map.of(
                    "date", record[0].toString(),
                    "durationSeconds", ((Number) record[1]).longValue()
            ));
        }

        return history;
    }

    // Record practice time without counting the same batch twice
    @Transactional
    public boolean recordPracticeTime(
            Long userId,
            String batchId,
            Long durationSeconds
    ) {

        if (batchId == null || durationSeconds == null) {
            throw new IllegalArgumentException(
                    "Batch ID and duration are required."
            );
        }

        // Validate UUID format
        try {
            UUID.fromString(batchId);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Invalid batch ID."
            );
        }

        // Accept batches between 1 and 30 seconds
        if (durationSeconds < 1 || durationSeconds > 30) {
            throw new IllegalArgumentException(
                    "Duration must be between 1 and 30 seconds."
            );
        }

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        // Register the batch ID.
        // PostgreSQL ignores an already registered batch ID.
        int inserted = em.createNativeQuery(
                        "INSERT INTO practice_time_batches " +
                                "(batch_id, user_id, received_at) " +
                                "VALUES (:batchId, :userId, CURRENT_TIMESTAMP) " +
                                "ON CONFLICT (batch_id) DO NOTHING"
                )
                .setParameter("batchId", batchId)
                .setParameter("userId", userId)
                .executeUpdate();

        // Duplicate batch: do not count the time again
        if (inserted == 0) {
            return false;
        }
        System.out.println("JAVA LOCAL DATE: " + LocalDate.now());
        System.out.println("CASABLANCA DATE: " + LocalDate.now(TIME_ZONE));
        // Use the Casablanca date
        LocalDate practiceDate = LocalDate.now(TIME_ZONE);

        // Create or update the daily total atomically
        em.createNativeQuery(
                        "INSERT INTO daily_practice_times " +
                                "(user_id, practice_date, duration_seconds) " +
                                "VALUES (:userId, :practiceDate, :duration) " +
                                "ON CONFLICT (user_id, practice_date) " +
                                "DO UPDATE SET duration_seconds = " +
                                "daily_practice_times.duration_seconds " +
                                "+ EXCLUDED.duration_seconds"
                )
                .setParameter("userId", userId)
                .setParameter("practiceDate", practiceDate)
                .setParameter("duration", durationSeconds)
                .executeUpdate();

        return true;
    }
}
