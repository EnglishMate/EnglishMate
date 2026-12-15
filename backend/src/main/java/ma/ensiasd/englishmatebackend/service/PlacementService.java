
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;

@ApplicationScoped
public class PlacementService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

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
                !englishLevel.matches("A1|A2|B1|B2|C1|C2")) {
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

        profile.setEnglishLevel(englishLevel);
        profile.setPlacementTestCompleted(true);

        em.merge(profile);

        return profile;
    }
}
