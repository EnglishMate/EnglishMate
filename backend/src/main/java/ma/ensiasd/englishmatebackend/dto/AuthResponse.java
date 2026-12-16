
package ma.ensiasd.englishmatebackend.dto;

public class AuthResponse {

    private Long id;
    private String fullName;
    private String email;
    private String englishLevel;
    private boolean placementTestCompleted;
    private String token;

    public AuthResponse() {
    }

    public AuthResponse(
            Long id,
            String fullName,
            String email,
            String englishLevel,
            boolean placementTestCompleted) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.englishLevel = englishLevel;
        this.placementTestCompleted = placementTestCompleted;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
