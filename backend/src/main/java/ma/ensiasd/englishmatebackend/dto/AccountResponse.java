package ma.ensiasd.englishmatebackend.dto;

public class AccountResponse {

    private Long id;
    private String fullName;
    private String email;
    private String nativeLanguage;
    private String picture;

    public AccountResponse() {
    }

    public AccountResponse(Long id, String fullName,
                           String email, String nativeLanguage,
                           String picture) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.nativeLanguage = nativeLanguage;
        this.picture = picture;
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

    public String getNativeLanguage() {
        return nativeLanguage;
    }

    public void setNativeLanguage(String nativeLanguage) {
        this.nativeLanguage = nativeLanguage;
    }

    public String getPicture() {
        return picture;
    }

    public void setPicture(String picture) {
        this.picture = picture;
    }
}