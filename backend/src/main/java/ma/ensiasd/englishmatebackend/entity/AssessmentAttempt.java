
package ma.ensiasd.englishmatebackend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "assessment_attempts")
public class AssessmentAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // INITIAL ou LEVEL_UP
    @Column(nullable = false, length = 20)
    private String mode;

    // Niveau évalué : A1, A2, B1, B2, C1 ou C2
    @Column(name = "target_level", length = 2)
    private String targetLevel;

    // IN_PROGRESS ou COMPLETED
    @Column(nullable = false, length = 20)
    private String status = "IN_PROGRESS";

    // Contient le test complet généré par Gemini,
    // y compris les bonnes réponses (backend uniquement).
    @Column(name = "test_data", nullable = false, columnDefinition = "TEXT")
    private String testData;

    // Réponses envoyées par l'utilisateur
    @Column(name = "user_answers", columnDefinition = "TEXT")
    private String userAnswers;

    // Résultat final
    private Integer score;

    private Boolean passed;

    @Column(name = "resulting_level", length = 2)
    private String resultingLevel;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @PrePersist
    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public String getTargetLevel() {
        return targetLevel;
    }

    public void setTargetLevel(String targetLevel) {
        this.targetLevel = targetLevel;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getTestData() {
        return testData;
    }

    public void setTestData(String testData) {
        this.testData = testData;
    }

    public String getUserAnswers() {
        return userAnswers;
    }

    public void setUserAnswers(String userAnswers) {
        this.userAnswers = userAnswers;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Boolean getPassed() {
        return passed;
    }

    public void setPassed(Boolean passed) {
        this.passed = passed;
    }

    public String getResultingLevel() {
        return resultingLevel;
    }

    public void setResultingLevel(String resultingLevel) {
        this.resultingLevel = resultingLevel;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}
