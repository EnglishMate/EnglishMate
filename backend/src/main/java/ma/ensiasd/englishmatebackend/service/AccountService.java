package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.dto.AccountRequest;
import ma.ensiasd.englishmatebackend.dto.AccountResponse;
import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;

@ApplicationScoped
public class AccountService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    @Transactional
    public AccountResponse getAccount(Long userId) {

        User user = findUser(userId);

        String nativeLanguage = null;

        if (user.getLearningProfile() != null) {
            nativeLanguage =
                    user.getLearningProfile().getNativeLanguage();
        }

        return new AccountResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                nativeLanguage,
                user.getPicture()
        );
    }

    @Transactional
    public AccountResponse updateAccount(
            Long userId, AccountRequest request) {

        if (request == null
                || request.getFullName() == null
                || request.getFullName().trim().isEmpty()
                || request.getNativeLanguage() == null
                || request.getNativeLanguage().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Name and native language are required."
            );
        }

        User user = findUser(userId);

        user.setFullName(request.getFullName().trim());

        LearningProfile profile = user.getLearningProfile();

        if (profile == null) {
            profile = new LearningProfile();
            user.setLearningProfile(profile);
        }

        profile.setNativeLanguage(
                request.getNativeLanguage().trim()
        );

        return getAccountResponse(user);
    }

    private User findUser(Long userId) {

        return em.createQuery(
                        "SELECT u FROM User u " +
                                "LEFT JOIN FETCH u.learningProfile " +
                                "WHERE u.id = :id",
                        User.class
                )
                .setParameter("id", userId)
                .getResultStream()
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );
    }

    private AccountResponse getAccountResponse(User user) {

        String nativeLanguage = null;

        if (user.getLearningProfile() != null) {
            nativeLanguage =
                    user.getLearningProfile().getNativeLanguage();
        }

        return new AccountResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                nativeLanguage,
                user.getPicture()
        );
    }
}