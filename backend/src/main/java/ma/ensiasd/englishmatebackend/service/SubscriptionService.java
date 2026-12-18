
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.SubscriptionType;
import ma.ensiasd.englishmatebackend.entity.SubscriptionStatus;

import java.time.LocalDateTime;

@ApplicationScoped
public class SubscriptionService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    // Get the subscription of a user
    @Transactional
    public User getSubscription(Long userId) {

        User user = findUser(userId);

        checkExpiration(user);

        return user;
    }

    // Activate a subscription (for testing purposes)
    @Transactional
    public User activateSubscription(
            Long userId,
            SubscriptionType subscriptionType) {

        if (subscriptionType == null
                || subscriptionType == SubscriptionType.FREE) {
            throw new IllegalArgumentException(
                    "Please choose Monthly or Yearly."
            );
        }

        User user = findUser(userId);

        LocalDateTime now = LocalDateTime.now();

        user.setSubscriptionType(subscriptionType);
        user.setSubscriptionStatus(SubscriptionStatus.ACTIVE);
        user.setSubscriptionStart(now);

        if (subscriptionType == SubscriptionType.MONTHLY) {
            user.setSubscriptionEnd(now.plusMonths(1));
        } else {
            user.setSubscriptionEnd(now.plusYears(1));
        }

        return user;
    }

    // Check if the subscription has expired
    private void checkExpiration(User user) {

        if (user.getSubscriptionType() != SubscriptionType.FREE
                && user.getSubscriptionEnd() != null
                && user.getSubscriptionEnd().isBefore(LocalDateTime.now())) {

            user.setSubscriptionType(SubscriptionType.FREE);
            user.setSubscriptionStatus(SubscriptionStatus.EXPIRED);
            user.setSubscriptionStart(null);
            user.setSubscriptionEnd(null);
        }
    }

    // Find user by ID
    private User findUser(Long userId) {

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        return user;
    }
}
