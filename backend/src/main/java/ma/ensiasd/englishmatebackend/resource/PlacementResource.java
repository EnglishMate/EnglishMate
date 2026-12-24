
package ma.ensiasd.englishmatebackend.resource;

import ma.ensiasd.englishmatebackend.dto.PlacementRequest;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;
import ma.ensiasd.englishmatebackend.service.PlacementService;

import jakarta.inject.Inject;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/placement")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class PlacementResource {

    @Inject
    private PlacementService placementService;

    // ==========================================
    // 1. TEST INITIAL
    // POST /api/placement/submit
    // ==========================================

    @POST
    @Path("/submit")
    public Response submitPlacement(PlacementRequest request) {

        try {
            if (request == null) {
                throw new IllegalArgumentException(
                        "Request is required."
                );
            }

            LearningProfile profile =
                    placementService.savePlacementResult(
                            request.getUserId(),
                            request.getScore(),
                            request.getEnglishLevel()
                    );

            PlacementResponse response = new PlacementResponse(
                    profile.getUser().getId(),
                    profile.getEnglishLevel(),
                    profile.isPlacementTestCompleted(),
                    true,
                    "Initial placement test completed successfully."
            );

            return Response.ok(response).build();

        } catch (IllegalArgumentException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    // ==========================================
    // 2. TEST DE PROGRESSION
    // POST /api/placement/level-up
    // ==========================================

    @POST
    @Path("/level-up")
    public Response submitLevelUp(PlacementRequest request) {

        try {
            if (request == null) {
                throw new IllegalArgumentException(
                        "Request is required."
                );
            }

            boolean passed =
                    placementService.submitLevelUpTest(
                            request.getUserId(),
                            request.getScore()
                    );

            String message;

            if (passed) {
                message = "Congratulations! You unlocked the next level.";
            } else {
                message = "You did not pass. Try again to unlock the next level.";
            }

            // Le service a mis à jour le profil en cas de réussite.
            // On récupère ici le niveau actuel.
            String currentLevel = placementService.getCurrentLevel(
                    request.getUserId()
            );

            LevelUpResponse response = new LevelUpResponse(
                    request.getUserId(),
                    currentLevel,
                    passed,
                    message
            );

            return Response.ok(response).build();

        } catch (IllegalArgumentException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    // ==========================================
    // 3. REPONSE DU TEST INITIAL
    // ==========================================

    public static class PlacementResponse {

        private Long userId;
        private String englishLevel;
        private boolean placementTestCompleted;
        private boolean success;
        private String message;

        public PlacementResponse() {
        }

        public PlacementResponse(
                Long userId,
                String englishLevel,
                boolean placementTestCompleted,
                boolean success,
                String message) {

            this.userId = userId;
            this.englishLevel = englishLevel;
            this.placementTestCompleted = placementTestCompleted;
            this.success = success;
            this.message = message;
        }

        public Long getUserId() {
            return userId;
        }

        public String getEnglishLevel() {
            return englishLevel;
        }

        public boolean isPlacementTestCompleted() {
            return placementTestCompleted;
        }

        public boolean isSuccess() {
            return success;
        }

        public String getMessage() {
            return message;
        }
    }

    // ==========================================
    // 4. REPONSE DU TEST DE PROGRESSION
    // ==========================================

    public static class LevelUpResponse {

        private Long userId;
        private String currentLevel;
        private boolean passed;
        private String message;

        public LevelUpResponse() {
        }

        public LevelUpResponse(
                Long userId,
                String currentLevel,
                boolean passed,
                String message) {

            this.userId = userId;
            this.currentLevel = currentLevel;
            this.passed = passed;
            this.message = message;
        }

        public Long getUserId() {
            return userId;
        }

        public String getCurrentLevel() {
            return currentLevel;
        }

        public boolean isPassed() {
            return passed;
        }

        public String getMessage() {
            return message;
        }
    }

    // ==========================================
    // 5. REPONSE D'ERREUR
    // ==========================================

    public static class ErrorResponse {

        private String message;

        public ErrorResponse() {
        }

        public ErrorResponse(String message) {
            this.message = message;
        }

        public String getMessage() {
            return message;
        }
    }
}
