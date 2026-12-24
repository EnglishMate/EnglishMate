
package ma.ensiasd.englishmatebackend.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import ma.ensiasd.englishmatebackend.service.JwtService;
import ma.ensiasd.englishmatebackend.service.ProgressService;

import java.util.Map;

@Path("/progress")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProgressResource {

    @Inject
    private JwtService jwtService;

    @Inject
    private ProgressService progressService;

    // Get current user's progress
    @GET
    @Path("/me")
    public Response getMyProgress(
            @HeaderParam("Authorization") String authorization) {

        try {
            Long userId = getUserId(authorization);

            Map<String, Object> progress =
                    progressService.getProgress(userId);

            return Response.ok(progress).build();

        } catch (SecurityException e) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", e.getMessage()))
                    .build();

        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(Map.of("error", e.getMessage()))
                    .build();
        }
    }

    // Record practice time
    @POST
    @Path("/practice-time")
    public Response recordPracticeTime(
            @HeaderParam("Authorization") String authorization,
            Map<String, Object> request) {

        try {
            Long userId = getUserId(authorization);

            if (request == null
                    || !(request.get("batchId") instanceof String)
                    || !(request.get("durationSeconds") instanceof Number)) {

                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(Map.of(
                                "error",
                                "batchId and durationSeconds are required."
                        ))
                        .build();
            }

            String batchId = (String) request.get("batchId");
            Number durationValue =
                    (Number) request.get("durationSeconds");

            long durationSeconds = durationValue.longValue();

            if (durationValue.doubleValue() != durationSeconds) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(Map.of(
                                "error",
                                "Duration must be a whole number."
                        ))
                        .build();
            }

            boolean recorded = progressService.recordPracticeTime(
                    userId,
                    batchId,
                    durationSeconds
            );

            return Response.ok(Map.of(
                    "recorded", recorded,
                    "message", recorded
                            ? "Practice time recorded."
                            : "This batch was already recorded."
            )).build();

        } catch (SecurityException e) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", e.getMessage()))
                    .build();

        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", e.getMessage()))
                    .build();
        }
    }
    // Get daily practice history for a specific month
@GET
@Path("/history")
public Response getPracticeHistory(
        @HeaderParam("Authorization") String authorization,
        @QueryParam("year") int year,
        @QueryParam("month") int month) {

    try {
        Long userId = getUserId(authorization);

        if (year < 2000 || month < 1 || month > 12) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", "Invalid year or month."))
                    .build();
        }

        return Response.ok(
                progressService.getPracticeHistory(userId, year, month)
        ).build();

    } catch (SecurityException e) {
        return Response.status(Response.Status.UNAUTHORIZED)
                .entity(Map.of("error", e.getMessage()))
                .build();

    } catch (IllegalArgumentException e) {
        return Response.status(Response.Status.BAD_REQUEST)
                .entity(Map.of("error", e.getMessage()))
                .build();
    }
}
    // Extract authenticated user ID from JWT
    private Long getUserId(String authorization) {

        if (authorization == null
                || !authorization.startsWith("Bearer ")) {
            throw new SecurityException(
                    "Missing or invalid authorization token."
            );
        }

        String token = authorization.substring(7);

        try {
            return jwtService.validateTokenAndGetUserId(token);
        } catch (Exception e) {
            throw new SecurityException(
                    "Invalid or expired token."
            );
        }
    }
}
