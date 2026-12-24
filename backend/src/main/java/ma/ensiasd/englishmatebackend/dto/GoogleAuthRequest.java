
package ma.ensiasd.englishmatebackend.dto;

public class GoogleAuthRequest {

    private String idToken;
    private String action;
    private RegisterRequest.LearningProfileRequest learningProfile;
    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }
    public GoogleAuthRequest() {
    }

    public String getIdToken() {
        return idToken;
    }

    public void setIdToken(String idToken) {
        this.idToken = idToken;
    }

    public RegisterRequest.LearningProfileRequest getLearningProfile() {
        return learningProfile;
    }

    public void setLearningProfile(
            RegisterRequest.LearningProfileRequest learningProfile) {
        this.learningProfile = learningProfile;
    }
}
