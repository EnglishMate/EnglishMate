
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
                    profile.isPlacementTestCompleted()
            );

            return Response.ok(response).build();

        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        }
    }

    public static class PlacementResponse {

        private Long userId;
        private String englishLevel;
        private boolean placementTestCompleted;

        public PlacementResponse() {
        }

        public PlacementResponse(
                Long userId,
                String englishLevel,
                boolean placementTestCompleted) {

            this.userId = userId;
            this.englishLevel = englishLevel;
            this.placementTestCompleted = placementTestCompleted;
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
    }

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
