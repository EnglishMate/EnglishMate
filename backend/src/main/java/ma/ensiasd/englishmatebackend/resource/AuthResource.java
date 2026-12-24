
package ma.ensiasd.englishmatebackend.resource;

import ma.ensiasd.englishmatebackend.dto.LoginRequest;
import ma.ensiasd.englishmatebackend.dto.RegisterRequest;
import ma.ensiasd.englishmatebackend.dto.GoogleAuthRequest;
import ma.ensiasd.englishmatebackend.dto.AuthResponse;

import ma.ensiasd.englishmatebackend.service.AuthService;
import ma.ensiasd.englishmatebackend.service.JwtService;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/auth")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AuthResource {

    @Inject
    private AuthService authService;

    @Inject
    private JwtService jwtService;

    // =========================
    // NORMAL REGISTER
    // =========================
    @POST
    @Path("/register")
    public Response register(RegisterRequest request) {
        try {
            if (request == null) {
                throw new IllegalArgumentException(
                        "Registration data is required."
                );
            }

            User user = authService.register(request);

            return Response.status(Response.Status.CREATED)
                    .entity(createAuthResponse(user))
                    .build();

        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    // =========================
    // NORMAL LOGIN
    // =========================
    @POST
    @Path("/login")
    public Response login(LoginRequest request) {
        try {
            if (request == null) {
                throw new IllegalArgumentException(
                        "Email and password are required."
                );
            }

            User user = authService.login(
                    request.getEmail(),
                    request.getPassword()
            );

            return Response.ok(createAuthResponse(user)).build();

        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    // =========================
    // GOOGLE REGISTER
    // =========================
    @POST
    @Path("/google/register")
    public Response googleRegister(GoogleAuthRequest request) {
        return processGoogleAuth(request, "REGISTER");
    }

    // =========================
    // GOOGLE LOGIN
    // =========================
    @POST
    @Path("/google/login")
    public Response googleLogin(GoogleAuthRequest request) {
        return processGoogleAuth(request, "LOGIN");
    }

    // =========================
    // PROCESS GOOGLE AUTH
    // =========================
    private Response processGoogleAuth(
            GoogleAuthRequest request,
            String action) {

        try {
            if (request == null ||
                    request.getIdToken() == null ||
                    request.getIdToken().isBlank()) {

                throw new IllegalArgumentException(
                        "Google authentication data is required."
                );
            }

            System.out.println("========== GOOGLE AUTH DEBUG ==========");
            System.out.println("ACTION: " + action);
            System.out.println("ID TOKEN RECEIVED: true");
            System.out.println("=======================================");

            User user = authService.googleLogin(
                    request.getIdToken(),
                    request.getLearningProfile(),
                    action
            );

            return Response.ok(createAuthResponse(user)).build();

        } catch (IllegalArgumentException e) {

            System.out.println("GOOGLE AUTH ERROR: " + e.getMessage());

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    // =========================
    // BUILD AUTH RESPONSE
    // =========================
    private AuthResponse createAuthResponse(User user) {

        LearningProfile profile = user.getLearningProfile();

        String englishLevel = null;
        boolean placementTestCompleted = false;
        String nativeLanguage = null;

        if (profile != null) {
            englishLevel = profile.getEnglishLevel();
            placementTestCompleted =
                    profile.isPlacementTestCompleted();
            nativeLanguage = profile.getNativeLanguage();
        }

        AuthResponse response = new AuthResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                englishLevel,
                placementTestCompleted
        );

        response.setNativeLanguage(nativeLanguage);

        response.setSubscriptionType(
                user.getSubscriptionType().name()
        );

        response.setSubscriptionStatus(
                user.getSubscriptionStatus().name()
        );

        response.setPicture(user.getPicture());

        String token = jwtService.generateToken(user.getId());
        response.setToken(token);

        return response;
    }

    // =========================
    // ERROR RESPONSE
    // =========================
    public static class ErrorResponse {

        public String message;

        public ErrorResponse(String message) {
            this.message = message;
        }
    }
}
