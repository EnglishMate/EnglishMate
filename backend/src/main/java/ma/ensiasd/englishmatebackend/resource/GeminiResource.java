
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
import jakarta.ws.rs.Consumes;
import ma.ensiasd.englishmatebackend.service.GeminiService;
import jakarta.ws.rs.Consumes;
import ma.ensiasd.englishmatebackend.service.GeminiService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.NoResultException;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.ScreenShareConversation;
import ma.ensiasd.englishmatebackend.entity.ScreenShareMessage;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PathParam;
import java.util.ArrayList;
import java.util.List;
@Path("/gemini")
@Produces(MediaType.APPLICATION_JSON)
public class GeminiResource {

    @Inject
    private JwtService jwtService;
    @Inject
    private GeminiService geminiService;
    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager entityManager;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/auth_tokens";

    private static final String MODEL =
            "models/gemini-4-live";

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

            // 6. Prepare Gemini request body
            String requestBody = """
{
  "uses": 1,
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

                // 11. Return token to React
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

    @POST
    @Path("/analyze-image")
    @Consumes(MediaType.APPLICATION_JSON)
    @Transactional
    public Response analyzeImage(
            @HeaderParam("Authorization") String authorization,
            Map<String, Object> requestData) {

        // 1. Vérifier le JWT

        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Authentication required."))
                    .build();
        }

        Long userId;

        try {
            String jwt = authorization.substring(7);
            userId = jwtService.validateTokenAndGetUserId(jwt);

        } catch (JwtException | IllegalArgumentException e) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Invalid or expired token."))
                    .build();
        }

        // 2. Vérifier les données reçues

        if (requestData == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", "Request body is required."))
                    .build();
        }

        String imageBase64 = (String) requestData.get("imageBase64");
        String mimeType = (String) requestData.get("mimeType");
        String question = (String) requestData.get("question");

        // 3. Retrouver l'utilisateur authentifié

        User user = entityManager.find(User.class, userId);

        if (user == null) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "User not found."))
                    .build();
        }

        // 4. Récupérer ou créer une conversation

        ScreenShareConversation conversation;

        Object rawConversationId = requestData.get("conversationId");

        try {

            if (rawConversationId == null) {

                conversation = new ScreenShareConversation();
                conversation.setUser(user);

                String title = (question == null || question.isBlank())
                        ? "Screen Share conversation"
                        : question.trim();

                if (title.length() > 200) {
                    title = title.substring(0, 200);
                }

                conversation.setTitle(title);

            } else {

                Long conversationId;

                if (rawConversationId instanceof Number) {
                    conversationId =
                            ((Number) rawConversationId).longValue();
                } else {
                    conversationId =
                            Long.parseLong(rawConversationId.toString());
                }

                // Vérifier que la conversation appartient à cet utilisateur

                conversation = entityManager.createQuery(
                                "SELECT c FROM ScreenShareConversation c " +
                                        "WHERE c.id = :conversationId " +
                                        "AND c.user.id = :userId",
                                ScreenShareConversation.class
                        )
                        .setParameter("conversationId", conversationId)
                        .setParameter("userId", userId)
                        .getSingleResult();
            }

        } catch (NoResultException e) {

            return Response.status(Response.Status.NOT_FOUND)
                    .entity(Map.of("error", "Conversation not found."))
                    .build();

        } catch (NumberFormatException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", "Invalid conversation ID."))
                    .build();
        }

        // 5. Récupérer le prénom de l'utilisateur

        String fullName = user.getFullName();

        String learnerName = (fullName == null || fullName.isBlank())
                ? "learner"
                : fullName.trim().split("\\s+")[0];

        // 6. Appeler Gemini

        try {

            String answer = geminiService.analyzeImage(
                    imageBase64,
                    mimeType,
                    question,
                    learnerName
            );

            // 7. Enregistrer la question et la réponse

            ScreenShareMessage userMessage =
                    new ScreenShareMessage(
                            ScreenShareMessage.Role.USER,
                            question == null ? "" : question
                    );

            ScreenShareMessage aiMessage =
                    new ScreenShareMessage(
                            ScreenShareMessage.Role.AI,
                            answer
                    );

            conversation.addMessage(userMessage);
            conversation.addMessage(aiMessage);

            if (conversation.getId() == null) {
                entityManager.persist(conversation);
            }

            entityManager.flush();

            // 8. Retourner la réponse et l'ID de conversation

            Map<String, Object> result = new HashMap<>();

            result.put("answer", answer);
            result.put("conversationId", conversation.getId());

            return Response.ok(result).build();

        } catch (IllegalArgumentException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", e.getMessage()))
                    .build();

        } catch (Exception e) {

            System.err.println(
                    "Gemini image analysis failed: "
                            + e.getClass().getSimpleName()
            );

            return Response.status(Response.Status.BAD_GATEWAY)
                    .entity(Map.of(
                            "error", "Unable to analyze the image."
                    ))
                    .build();
        }
    }
    @GET
    @Path("/conversations")
    @Transactional
    public Response getConversations(
            @HeaderParam("Authorization") String authorization) {

        // 1. Vérifier le JWT
        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Authentication required."))
                    .build();
        }

        Long userId;

        try {
            String jwt = authorization.substring(7);
            userId = jwtService.validateTokenAndGetUserId(jwt);

        } catch (JwtException | IllegalArgumentException e) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Invalid or expired token."))
                    .build();
        }

        // 2. Récupérer les conversations de cet utilisateur
        List<ScreenShareConversation> conversations =
                entityManager.createQuery(
                                "SELECT c FROM ScreenShareConversation c " +
                                        "WHERE c.user.id = :userId " +
                                        "ORDER BY c.createdAt DESC",
                                ScreenShareConversation.class
                        )
                        .setParameter("userId", userId)
                        .getResultList();

        // 3. Préparer la réponse JSON
        List<Map<String, Object>> result = new ArrayList<>();

        for (ScreenShareConversation conversation : conversations) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", conversation.getId());
            item.put("title", conversation.getTitle());
            item.put("createdAt",
                    conversation.getCreatedAt() == null
                            ? null
                            : conversation.getCreatedAt().toString());

            result.add(item);
        }

        return Response.ok(result).build();
    }
    @GET
    @Path("/conversations/{id}/messages")
    @Transactional
    public Response getConversationMessages(
            @HeaderParam("Authorization") String authorization,
            @PathParam("id") Long conversationId) {

        // 1. Vérifier le JWT
        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Authentication required."))
                    .build();
        }

        Long userId;

        try {
            String jwt = authorization.substring(7);
            userId = jwtService.validateTokenAndGetUserId(jwt);

        } catch (JwtException | IllegalArgumentException e) {

            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(Map.of("error", "Invalid or expired token."))
                    .build();
        }

        // 2. Vérifier que la conversation appartient à l'utilisateur
        List<ScreenShareConversation> conversations =
                entityManager.createQuery(
                                "SELECT c FROM ScreenShareConversation c " +
                                        "WHERE c.id = :conversationId " +
                                        "AND c.user.id = :userId",
                                ScreenShareConversation.class
                        )
                        .setParameter("conversationId", conversationId)
                        .setParameter("userId", userId)
                        .getResultList();

        if (conversations.isEmpty()) {

            return Response.status(Response.Status.NOT_FOUND)
                    .entity(Map.of("error", "Conversation not found."))
                    .build();
        }

        // 3. Récupérer les messages
        ScreenShareConversation conversation = conversations.get(0);

        List<Map<String, Object>> result = new ArrayList<>();

        for (ScreenShareMessage message : conversation.getMessages()) {

            Map<String, Object> item = new HashMap<>();

            item.put("id", message.getId());
            item.put("role", message.getRole().name().toLowerCase());
            item.put("content", message.getContent());

            item.put("createdAt",
                    message.getCreatedAt() == null
                            ? null
                            : message.getCreatedAt().toString());

            result.add(item);
        }

        return Response.ok(result).build();
    }

}
