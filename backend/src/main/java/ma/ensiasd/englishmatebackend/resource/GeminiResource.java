
package ma.ensiasd.englishmatebackend.resource;

import jakarta.inject.Inject;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;

import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.QueryParam;

import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import ma.ensiasd.englishmatebackend.config.GeminiConfig;
import ma.ensiasd.englishmatebackend.service.JwtService;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import io.jsonwebtoken.JwtException;

@Path("/gemini")
@Produces(MediaType.APPLICATION_JSON)
public class GeminiResource {

    @Inject
    private JwtService jwtService;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/auth_tokens";

    private static final String MODEL =
            "models/gemini-4-live";

    // Only allow the voices assigned to our four tutors
    private static final Set<String> ALLOWED_VOICES = Set.of(
            "Aoede",
            "Charon",
            "Kore",
            "Fenrir"
    );

    @POST
    @Path("/token")
    public Response createLiveToken(
            @HeaderParam("Authorization") String authorization,
            @QueryParam("voiceName") String requestedVoice) {

        // 1. Verify JWT presence
        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Authentication required."))
                    .build();
        }

        String jwt = authorization.substring(7);

        // 2. Verify JWT validity
        try {
            jwtService.validateTokenAndGetUserId(jwt);

        } catch (JwtException | IllegalArgumentException e) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Invalid or expired token."))
                    .build();
        }

        // 3. Validate selected voice
        String voiceName = requestedVoice;

        if (voiceName == null || !ALLOWED_VOICES.contains(voiceName)) {
            voiceName = "Aoede";
        }

        try {
            // 4. Get Gemini API key
            String apiKey = GeminiConfig.getApiKey();

            // 5. Define token expiration
            Instant now = Instant.now();

            String expiration =
                    now.plusSeconds(1800).toString();

            String newSessionExpiration =
                    now.plusSeconds(60).toString();

            // 6. Prepare Gemini request body with selected voice
            String requestBody = """
            {
              "uses": 1,
              "expireTime": "%s",
              "newSessionExpireTime": "%s",
              "bidiGenerateContentSetup": {
                "model": "%s",
                "sessionResumption": {},
                "generationConfig": {
                  "responseModalities": ["AUDIO"],
                  "speechConfig": {
                    "voiceConfig": {
                      "prebuiltVoiceConfig": {
                        "voiceName": "%s"
                      }
                    }
                  }
                }
              }
            }
            """.formatted(
                    expiration,
                    newSessionExpiration,
                    MODEL,
                    voiceName
            );

            // 7. Create HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GEMINI_URL))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            // 8. Send request to Gemini
            HttpClient client = HttpClient.newHttpClient();

            HttpResponse<String> googleResponse =
                    client.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

            // 9. Check Google response
            if (googleResponse.statusCode() < 200 ||
                    googleResponse.statusCode() >= 300) {

                System.err.println(
                        "Gemini token API error: HTTP " +
                                googleResponse.statusCode()
                );

                System.err.println(
                        "Gemini error details: " +
                                googleResponse.body()
                );

                return Response.status(Response.Status.BAD_GATEWAY)
                        .entity(Map.of(
                                "error", "Unable to create Gemini token."
                        ))
                        .build();
            }

            // 10. Read temporary token
            try (Jsonb jsonb = JsonbBuilder.create()) {

                Map<?, ?> googleData = jsonb.fromJson(
                        googleResponse.body(),
                        Map.class
                );

                Object token = googleData.get("name");

                if (token == null) {

                    return Response.status(Response.Status.BAD_GATEWAY)
                            .entity(Map.of(
                                    "error", "Gemini did not return a token."
                            ))
                            .build();
                }

                // 11. Return token and selected voice to React
                Map<String, Object> result = new HashMap<>();

                result.put("token", token);
                result.put("expiresAt", expiration);
                result.put("model", MODEL);
                result.put("voiceName", voiceName);

                return Response.ok(result).build();
            }

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            return Response.serverError()
                    .entity(Map.of("error", "Request interrupted."))
                    .build();

        } catch (Exception e) {

            System.err.println(
                    "Gemini token creation failed: " +
                            e.getClass().getSimpleName()
            );

            return Response.serverError()
                    .entity(Map.of("error", "Internal server error."))
                    .build();
        }
    }
}
