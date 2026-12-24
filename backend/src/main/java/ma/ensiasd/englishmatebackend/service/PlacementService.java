
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;
import ma.ensiasd.englishmatebackend.entity.UnlockedLevel;

import java.util.List;

@ApplicationScoped
public class PlacementService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    private static final List<String> LEVELS =
            List.of("A1", "A2", "B1", "B2", "C1", "C2");

    private static final int PASSING_SCORE = 12;
    private static final int MAX_SCORE = 15;

    // ==========================================
    // 1. TEST INITIAL
    // ==========================================

    @Transactional
    public LearningProfile savePlacementResult(
            Long userId,
            int score,
            String englishLevel) {

        validateUserId(userId);
        validateScore(score);

        if (englishLevel == null || !LEVELS.contains(englishLevel)) {
            throw new IllegalArgumentException("Invalid English level.");
        }

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        LearningProfile profile = user.getLearningProfile();

        if (profile == null) {
            throw new IllegalArgumentException(
                    "Learning profile not found for this user."
            );
        }

        // Empêcher de refaire le test initial
        if (profile.isPlacementTestCompleted()) {
            throw new IllegalArgumentException(
                    "Initial placement test already completed."
            );
        }

        // Enregistrer le niveau initial
        profile.setEnglishLevel(englishLevel);
        profile.setPlacementTestCompleted(true);

        // Débloquer tous les niveaux jusqu'au niveau obtenu
        int achievedLevelIndex = LEVELS.indexOf(englishLevel);

        for (int i = 0; i <= achievedLevelIndex; i++) {
            unlockLevel(user, LEVELS.get(i));
        }

        return profile;
    }

    // ==========================================
    // 2. TEST DE PROGRESSION
    // ==========================================

    @Transactional
    public boolean submitLevelUpTest(Long userId, int score) {

        validateUserId(userId);
        validateScore(score);

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        LearningProfile profile = user.getLearningProfile();

        if (profile == null || !profile.isPlacementTestCompleted()) {
            throw new IllegalArgumentException(
                    "Complete the initial placement test first."
            );
        }

        String currentLevel = profile.getEnglishLevel();

        if (currentLevel == null || !LEVELS.contains(currentLevel)) {
            throw new IllegalArgumentException(
                    "Current English level is invalid."
            );
        }

        // Trouver le niveau suivant
        String nextLevel = getNextLevel(currentLevel);

        if (nextLevel == null) {
            throw new IllegalArgumentException(
                    "You have already reached the highest level."
            );
        }

        // Vérifier si le test est réussi
        if (score < PASSING_SCORE) {
            return false;
        }

        // Mettre à jour le niveau actuel
        profile.setEnglishLevel(nextLevel);

        // Débloquer le nouveau niveau
        unlockLevel(user, nextLevel);

        return true;
    }

    public String getCurrentLevel(Long userId) {

        User user = em.find(User.class, userId);

        if (user == null || user.getLearningProfile() == null) {
            throw new IllegalArgumentException("User or profile not found.");
        }

        return user.getLearningProfile().getEnglishLevel();
    }

    // ==========================================
    // 3. TROUVER LE NIVEAU SUIVANT
    // ==========================================

    private String getNextLevel(String currentLevel) {

        int index = LEVELS.indexOf(currentLevel);

        if (index == -1 || index == LEVELS.size() - 1) {
            return null;
        }

        return LEVELS.get(index + 1);
    }

    // ==========================================
    // 4. DÉBLOQUER UN NIVEAU
    // ==========================================

    private void unlockLevel(User user, String level) {

        Long count = em.createQuery(
                        "SELECT COUNT(ul) FROM UnlockedLevel ul " +
                                "WHERE ul.user.id = :userId AND ul.level = :level",
                        Long.class
                )
                .setParameter("userId", user.getId())
                .setParameter("level", level)
                .getSingleResult();

        if (count == 0) {

            UnlockedLevel unlockedLevel = new UnlockedLevel();

            unlockedLevel.setUser(user);
            unlockedLevel.setLevel(level);

            em.persist(unlockedLevel);
        }
    }

    // ==========================================
    // 5. VALIDATIONS
    // ==========================================

    private void validateUserId(Long userId) {

        if (userId == null) {
            throw new IllegalArgumentException("User ID is required.");
        }
    }

    private void validateScore(int score) {

        if (score < 0 || score > MAX_SCORE) {
            throw new IllegalArgumentException("Invalid test score.");
        }
    }
}
