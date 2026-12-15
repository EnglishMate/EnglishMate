
package ma.ensiasd.englishmatebackend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "learning_profiles")
public class LearningProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "learning_goal", length = 150)
    private String learningGoal;

    @Column(name = "learning_reason", length = 150)
    private String learningReason;

    @Column(name = "learning_style", length = 150)
    private String learningStyle;

    @Column(name = "age_range", length = 20)
    private String ageRange;

    @Column(name = "native_language", length = 100)
    private String nativeLanguage;

    @Column(name = "practice_time", length = 100)
    private String practiceTime;

    // English placement test
    @Column(name = "english_level", length = 5)
    private String englishLevel;

    @Column(name = "placement_test_completed", nullable = false)
    private boolean placementTestCompleted = false;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    public LearningProfile() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLearningGoal() {
        return learningGoal;
    }

    public void setLearningGoal(String learningGoal) {
        this.learningGoal = learningGoal;
    }

    public String getLearningReason() {
        return learningReason;
    }

    public void setLearningReason(String learningReason) {
        this.learningReason = learningReason;
    }

    public String getLearningStyle() {
        return learningStyle;
    }

    public void setLearningStyle(String learningStyle) {
        this.learningStyle = learningStyle;
    }

    public String getAgeRange() {
        return ageRange;
    }

    public void setAgeRange(String ageRange) {
        this.ageRange = ageRange;
    }

    public String getNativeLanguage() {
        return nativeLanguage;
    }

    public void setNativeLanguage(String nativeLanguage) {
        this.nativeLanguage = nativeLanguage;
    }

    public String getPracticeTime() {
        return practiceTime;
    }

    public void setPracticeTime(String practiceTime) {
        this.practiceTime = practiceTime;
    }

    public String getEnglishLevel() {
        return englishLevel;
    }

    public void setEnglishLevel(String englishLevel) {
        this.englishLevel = englishLevel;
    }

    public boolean isPlacementTestCompleted() {
        return placementTestCompleted;
    }

    public void setPlacementTestCompleted(boolean placementTestCompleted) {
        this.placementTestCompleted = placementTestCompleted;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
