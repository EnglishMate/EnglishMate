
package ma.ensiasd.englishmatebackend.dto;

public class RegisterRequest {

    private String fullName;
    private String email;
    private String password;
    private LearningProfileRequest learningProfile;

    public RegisterRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public LearningProfileRequest getLearningProfile() {
        return learningProfile;
    }

    public void setLearningProfile(LearningProfileRequest learningProfile) {
        this.learningProfile = learningProfile;
    }

    public static class LearningProfileRequest {

        private String learningGoal;
        private String learningReason;
        private String learningStyle;
        private String ageRange;
        private String nativeLanguage;
        private String practiceTime;

        public LearningProfileRequest() {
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
    }
}
