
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

    @Transactional
    public LearningProfile savePlacementResult(
            Long userId,
            int score,
            String englishLevel) {

        if (userId == null) {
            throw new IllegalArgumentException("User ID is required.");
        }

        if (score < 0 || score > 15) {
            throw new IllegalArgumentException("Invalid test score.");
        }

        if (englishLevel == null ||
                !LEVELS.contains(englishLevel)) {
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

        // Enregistrer le niveau initial de l'utilisateur
        profile.setEnglishLevel(englishLevel);
        profile.setPlacementTestCompleted(true);

        em.merge(profile);

        // Débloquer tous les niveaux jusqu'au résultat obtenu
        int achievedLevelIndex = LEVELS.indexOf(englishLevel);

        for (int i = 0; i <= achievedLevelIndex; i++) {

            String level = LEVELS.get(i);

            Long existingLevelCount = em.createQuery(
                            "SELECT COUNT(ul) FROM UnlockedLevel ul " +
                                    "WHERE ul.user.id = :userId AND ul.level = :level",
                            Long.class
                    )
                    .setParameter("userId", userId)
                    .setParameter("level", level)
                    .getSingleResult();

            if (existingLevelCount == 0) {

                UnlockedLevel unlockedLevel = new UnlockedLevel();

                unlockedLevel.setUser(user);
                unlockedLevel.setLevel(level);

                em.persist(unlockedLevel);
            }
        }

        return profile;
    }
}
