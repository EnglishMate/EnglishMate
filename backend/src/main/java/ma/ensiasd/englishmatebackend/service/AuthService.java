
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.dto.RegisterRequest;
import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;

import com.google.auth.oauth2.TokenVerifier;
import com.google.api.client.json.webtoken.JsonWebSignature;

import java.util.List;

@ApplicationScoped
public class AuthService {

    private static final String GOOGLE_CLIENT_ID =
            "499664376704-qn9nhoa1qkv5kv871vksa4klobt3tcq9.apps.googleusercontent.com";

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    // ==========================================
    // LOCAL REGISTRATION
    // ==========================================

    @Transactional
    public User register(RegisterRequest request) {

        if (request == null
                || request.getFullName() == null
                || request.getFullName().trim().isEmpty()
                || request.getEmail() == null
                || request.getEmail().trim().isEmpty()
                || request.getPassword() == null
                || request.getPassword().length() < 8) {

            throw new IllegalArgumentException(
                    "Please provide valid registration information. Password must contain at least 8 characters."
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        Long count = em.createQuery(
                "SELECT COUNT(u) FROM User u WHERE u.email = :email",
                Long.class
        ).setParameter("email", email).getSingleResult();

        if (count > 0) {
            throw new IllegalArgumentException(
                    "This email is already registered."
            );
        }

        User user = new User();

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);

        user.setPasswordHash(
                org.mindrot.jbcrypt.BCrypt.hashpw(
                        request.getPassword(),
                        org.mindrot.jbcrypt.BCrypt.gensalt()
                )
        );

        user.setProvider("LOCAL");

        createLearningProfile(user, request.getLearningProfile());

        em.persist(user);

        return user;
    }

    // ==========================================
    // LOCAL LOGIN
    // ==========================================

    @Transactional
    public User login(String email, String password) {

        if (email == null || email.trim().isEmpty()
                || password == null || password.isEmpty()) {

            throw new IllegalArgumentException(
                    "Email and password are required."
            );
        }

        String normalizedEmail = email.trim().toLowerCase();

        List<User> users = em.createQuery(
                        "SELECT u FROM User u LEFT JOIN FETCH u.learningProfile WHERE u.email = :email",
                        User.class
                )
                .setParameter("email", normalizedEmail)
                .getResultList();

        if (users.isEmpty()) {
            throw new IllegalArgumentException(
                    "Invalid email or password."
            );
        }

        User user = users.get(0);

        if (user.getPasswordHash() == null
                || !org.mindrot.jbcrypt.BCrypt.checkpw(
                password,
                user.getPasswordHash()
        )) {

            throw new IllegalArgumentException(
                    "Invalid email or password."
            );
        }

        return user;
    }

    // ==========================================
    // GOOGLE AUTHENTICATION
    // ==========================================

    @Transactional
    public User googleLogin(
            String idToken,
            RegisterRequest.LearningProfileRequest profileRequest,
            String action) {

        if (idToken == null || idToken.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Google token is required."
            );
        }

        if (action == null || action.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Google authentication action is required."
            );
        }

        action = action.trim().toUpperCase();

        if (!action.equals("LOGIN") && !action.equals("REGISTER")) {
            throw new IllegalArgumentException(
                    "Invalid Google authentication action."
            );
        }

        try {

            // Verify Google token
            TokenVerifier verifier = TokenVerifier.newBuilder()
                    .setAudience(GOOGLE_CLIENT_ID)
                    .build();

            JsonWebSignature signedToken = verifier.verify(idToken);

            JsonWebSignature.Payload payload = signedToken.getPayload();

            String issuer = payload.getIssuer();

            if (!"https://accounts.google.com".equals(issuer)
                    && !"accounts.google.com".equals(issuer)) {

                throw new IllegalArgumentException(
                        "Invalid Google token issuer."
                );
            }

            String googleId = payload.getSubject();
            String email = (String) payload.get("email");
            String name = (String) payload.get("name");
            String picture = (String) payload.get("picture");

            boolean emailVerified = Boolean.parseBoolean(
                    String.valueOf(payload.get("email_verified"))
            );

            if (googleId == null
                    || email == null
                    || !emailVerified) {

                throw new IllegalArgumentException(
                        "Google email is missing or not verified."
                );
            }

            email = email.trim().toLowerCase();

            // ======================================
            // 1. SEARCH BY GOOGLE ID
            // ======================================

            List<User> googleUsers = em.createQuery(
                            "SELECT u FROM User u LEFT JOIN FETCH u.learningProfile WHERE u.googleId = :googleId",
                            User.class
                    )
                    .setParameter("googleId", googleId)
                    .getResultList();

            if (!googleUsers.isEmpty()) {

                User existingUser = googleUsers.get(0);

                if (action.equals("LOGIN")) {

                    // Existing Google account: login allowed
                    return existingUser;

                } else {

                    // Account already exists: registration refused
                    throw new IllegalArgumentException(
                            "This Google account is already registered. Please log in."
                    );
                }
            }

            // ======================================
            // 2. SEARCH BY EMAIL
            // ======================================

            List<User> emailUsers = em.createQuery(
                            "SELECT u FROM User u LEFT JOIN FETCH u.learningProfile WHERE u.email = :email",
                            User.class
                    )
                    .setParameter("email", email)
                    .getResultList();

            if (!emailUsers.isEmpty()) {

                if (action.equals("LOGIN")) {

                    throw new IllegalArgumentException(
                            "An account with this email already exists. Please use your original login method."
                    );

                } else {

                    throw new IllegalArgumentException(
                            "An account with this email already exists. Please log in."
                    );
                }
            }

            // ======================================
            // 3. NO ACCOUNT FOUND
            // ======================================

            if (action.equals("LOGIN")) {

                // Login must never create an account
                throw new IllegalArgumentException(
                        "No account found with this Google account. Please sign up first."
                );
            }

            // ======================================
            // 4. CREATE NEW GOOGLE ACCOUNT
            // Only REGISTER can reach this section
            // ======================================

            User user = new User();

            user.setFullName(name != null ? name : email);
            user.setEmail(email);
            user.setGoogleId(googleId);
            user.setPicture(picture);
            user.setProvider("GOOGLE");

            createLearningProfile(user, profileRequest);

            em.persist(user);

            return user;

        } catch (TokenVerifier.VerificationException e) {

            throw new IllegalArgumentException(
                    "Invalid or expired Google token."
            );
        }
    }

    // ==========================================
    // CREATE LEARNING PROFILE
    // ==========================================

    private void createLearningProfile(
            User user,
            RegisterRequest.LearningProfileRequest profileRequest) {

        if (profileRequest != null) {

            LearningProfile profile = new LearningProfile();

            profile.setLearningGoal(profileRequest.getLearningGoal());
            profile.setLearningReason(profileRequest.getLearningReason());
            profile.setLearningStyle(profileRequest.getLearningStyle());
            profile.setAgeRange(profileRequest.getAgeRange());
            profile.setNativeLanguage(profileRequest.getNativeLanguage());
            profile.setPracticeTime(profileRequest.getPracticeTime());

            user.setLearningProfile(profile);
        }
    }
}
