
package ma.ensiasd.englishmatebackend.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.SubscriptionType;
import ma.ensiasd.englishmatebackend.service.JwtService;
import ma.ensiasd.englishmatebackend.service.SubscriptionService;

import java.util.HashMap;
import java.util.Map;

@Path("/subscription")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SubscriptionResource {

    @Inject
    private JwtService jwtService;

    @Inject
    private SubscriptionService subscriptionService;

    // Get current user's subscription
    @GET
    @Path("/me")
    public Response getMySubscription(
            @HeaderParam("Authorization") String authorization) {

        try {
            Long userId = getUserId(authorization);

            User user = subscriptionService.getSubscription(userId);

            return Response.ok(buildResponse(user)).build();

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

    // Activate subscription - TESTING ONLY
    @POST
    @Path("/activate")
    public Response activateSubscription(
            @HeaderParam("Authorization") String authorization,
            Map<String, String> request) {

        try {
            Long userId = getUserId(authorization);

            if (request == null || request.get("subscriptionType") == null) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(Map.of("error", "Subscription type is required."))
                        .build();
            }

            SubscriptionType type = SubscriptionType.valueOf(
                    request.get("subscriptionType").trim().toUpperCase()
            );

            User user = subscriptionService.activateSubscription(userId, type);

            return Response.ok(buildResponse(user)).build();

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

    // Extract authenticated user ID
    private Long getUserId(String authorization) {

        if (authorization == null
                || !authorization.startsWith("Bearer ")) {
            throw new SecurityException("Missing or invalid authorization token.");
        }

        String token = authorization.substring(7);

        try {
            return jwtService.validateTokenAndGetUserId(token);
        } catch (Exception e) {
            throw new SecurityException("Invalid or expired token.");
        }
    }

    // Build safe response
    private Map<String, Object> buildResponse(User user) {

        Map<String, Object> response = new HashMap<>();

        response.put("subscriptionType", user.getSubscriptionType().name());
        response.put("subscriptionStatus", user.getSubscriptionStatus().name());
        response.put("subscriptionStart", user.getSubscriptionStart());
        response.put("subscriptionEnd", user.getSubscriptionEnd());

        return response;
    }
}
