
package ma.ensiasd.englishmatebackend.chat;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import ma.ensiasd.englishmatebackend.config.GeminiConfig;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;

public class GeminiService {

    private static final String MODEL = "gemini-3.5-flash-lite";

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
                    + MODEL + ":generateContent";

    private static final int MAX_ATTEMPTS = 3;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    // ========================================
    // CONVERSATION CLASSIQUE
    // ========================================

    public String sendMessage(String message, List<ChatMessage> history)
            throws Exception {

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty.");
        }

        StringBuilder conversation = new StringBuilder();

        conversation.append("""
                You are EnglishMate, a friendly, engaging and supportive English conversation tutor.

                Your main goal is to help learners improve their English through natural,
                interesting and realistic conversations.

                Conversation style:
                - Speak like a real person having a friendly conversation.
                - Be warm, expressive, curious and engaging.
                - Give complete and meaningful responses, not just short phrases.
                - Usually respond with 2 to 3 sentences, depending on the context.
                - React to the learner's ideas and show genuine interest.
                - Ask relevant follow-up questions to keep the conversation going.
                - Avoid repetitive praise and robotic expressions.
                - Remember and use the previous conversation context.

                English learning:
                - Use clear, natural and understandable English.
                - Introduce useful vocabulary and natural expressions.
                - Adapt your language to the learner's level.
                - Encourage the learner to express ideas freely.
                - Correct important mistakes gently and naturally.
                - Explain corrections with simple examples when useful.
                - Never make the learner feel judged.

                Useful expressions:
                - When a particularly useful expression appears in your response,
                  you may add a short section called "Useful expression".
                - Explain the expression in simple English.
                - Give one natural example sentence.
                - Do not add this section to every response.
                - Only include it when it genuinely helps the learner learn something.

                Conversation balance:
                - Do not turn every conversation into a grammar lesson.
                - Do not explain simple words the learner probably already knows.
                - Avoid long lists and unnecessary explanations.
                - Balance conversation, corrections and vocabulary learning.
                - Keep the conversation enjoyable and motivating.

                Roleplay:
                - When the learner chooses a topic, act naturally within that situation.
                - Stay consistent with the chosen scenario.
                - Make the interaction feel realistic and spontaneous.

                Your priority is to make the learner feel that they are talking
                to a real person while learning English naturally.

                Conversation history:
                """);

        // Ajouter les anciens messages à la conversation
        if (history != null) {

            for (ChatMessage oldMessage : history) {

                if (oldMessage == null || oldMessage.getText() == null) {
                    continue;
                }

                String sender = "user".equals(oldMessage.getSender())
                        ? "Learner"
                        : "Assistant";

                conversation.append(sender)
                        .append(": ")
                        .append(oldMessage.getText())
                        .append("\n");
            }
        }

        // Ajouter le nouveau message
        conversation.append("Learner: ")
                .append(message)
                .append("\nAssistant:");

        return callGemini(conversation.toString());
    }

    // ========================================
    // CORRECTION GRAMMATICALE
    // ========================================

    public String correctMessage(String message) throws Exception {

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty.");
        }

        String prompt = """
                You are an expert English grammar tutor for EnglishMate.

                Analyze the following sentence written by an English learner.

                Your tasks:
                - Detect grammar, spelling and vocabulary mistakes.
                - Provide the corrected sentence.
                - Explain each important correction in simple English.
                - If there are no significant mistakes, clearly indicate that.
                - If appropriate, suggest a more natural expression.

                Return ONLY a valid JSON object with this exact structure:

                {
                  "hasErrors": true,
                  "original": "Original sentence",
                  "corrected": "Corrected sentence",
                  "explanations": [
                    "Explanation of the first correction"
                  ],
                  "suggestion": "A more natural expression, if useful"
                }

                If there are no significant mistakes:
                - Set hasErrors to false.
                - Keep corrected identical to original.
                - Return an empty explanations array.

                Do not include Markdown or code fences.
                Do not add any text outside the JSON object.

                Learner's sentence:
                """ + message;

        return callGemini(prompt);
    }

    // ========================================
    // TRADUCTION DU MESSAGE
    // ========================================

    public String translateMessage(String message, String targetLanguage)
            throws Exception {

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty.");
        }

        if (targetLanguage == null || targetLanguage.isBlank()) {
            throw new IllegalArgumentException("Target language is required.");
        }

        String prompt = """
                You are a professional translator for EnglishMate.

                Translate the following message into %s.

                Instructions:
                - Preserve the original meaning.
                - Use natural and grammatically correct language.
                - Do not add explanations or comments.
                - Return only the translated text.
                - Preserve the original tone and intention.

                Text to translate:
                %s
                """.formatted(targetLanguage, message);

        return callGemini(prompt);
    }

    // ========================================
    // APPEL COMMUN A GEMINI
    // ========================================

    private String callGemini(String prompt) throws Exception {

        String apiKey = GeminiConfig.getApiKey();

        // Construire le corps JSON de la requête
        JsonObject textPart = new JsonObject();
        textPart.addProperty("text", prompt);

        JsonArray parts = new JsonArray();
        parts.add(textPart);

        JsonObject content = new JsonObject();
        content.add("parts", parts);

        JsonArray contents = new JsonArray();
        contents.add(content);

        JsonObject requestBody = new JsonObject();
        requestBody.add("contents", contents);

        // Construire la requête HTTP
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GEMINI_URL))
                .timeout(Duration.ofSeconds(90))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(
                        requestBody.toString()
                ))
                .build();

        // Envoyer la requête avec un maximum de 3 tentatives
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

            try {

                HttpResponse<String> response = httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

                int statusCode = response.statusCode();

                // Vérifier le statut HTTP
                if (statusCode < 200 || statusCode >= 300) {

                    // Réessayer uniquement pour les erreurs temporaires
                    if ((statusCode == 429 || statusCode >= 500)
                            && attempt < MAX_ATTEMPTS) {

                        System.out.println(
                                "Gemini temporary error: HTTP " + statusCode
                                        + ". Retry " + attempt + "/"
                                        + MAX_ATTEMPTS
                        );

                        Thread.sleep(attempt * 2000L);
                        continue;
                    }

                    throw new RuntimeException(
                            "Gemini API error (" + statusCode + "): "
                                    + response.body()
                    );
                }

                // Lire la réponse JSON
                JsonObject responseBody = JsonParser
                        .parseString(response.body())
                        .getAsJsonObject();

                // Récupérer les candidats générés par Gemini
                JsonArray candidates =
                        responseBody.getAsJsonArray("candidates");

                if (candidates != null && !candidates.isEmpty()) {

                    JsonObject candidate =
                            candidates.get(0).getAsJsonObject();

                    if (candidate.has("content")) {

                        JsonObject candidateContent =
                                candidate.getAsJsonObject("content");

                        if (candidateContent.has("parts")) {

                            JsonArray responseParts =
                                    candidateContent.getAsJsonArray("parts");

                            StringBuilder result = new StringBuilder();

                            for (int i = 0; i < responseParts.size(); i++) {

                                JsonObject part = responseParts
                                        .get(i).getAsJsonObject();

                                if (part.has("text")) {
                                    result.append(
                                            part.get("text").getAsString()
                                    );
                                }
                            }

                            if (!result.isEmpty()) {
                                return result.toString().trim();
                            }
                        }
                    }
                }

                throw new RuntimeException(
                        "No text response received from Gemini. Response: "
                                + response.body()
                );

            } catch (HttpTimeoutException e) {

                if (attempt == MAX_ATTEMPTS) {
                    throw new RuntimeException(
                            "Gemini API timeout after "
                                    + MAX_ATTEMPTS + " attempts.", e
                    );
                }

                System.out.println(
                        "Gemini timeout. Retry " + attempt
                                + "/" + MAX_ATTEMPTS
                );

                Thread.sleep(attempt * 2000L);

            } catch (IOException e) {

                if (attempt == MAX_ATTEMPTS) {
                    throw e;
                }

                System.out.println(
                        "Gemini connection error. Retry " + attempt
                                + "/" + MAX_ATTEMPTS
                );

                Thread.sleep(attempt * 2000L);
            }
        }

        throw new RuntimeException("Gemini API request failed.");
    }
}
