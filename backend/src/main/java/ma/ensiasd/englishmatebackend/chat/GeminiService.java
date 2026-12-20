
package ma.ensiasd.englishmatebackend.chat;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

public class GeminiService {

    private static final String API_URL =
            "https://generativelanguage.googleapis.com/v1beta/interactions";

    private static final String MODEL = "gemini-3.5-flash-lite";

    private final HttpClient httpClient = HttpClient.newHttpClient();

    // ========================================
    // CONVERSATION CLASSIQUE
    // ========================================

    public String sendMessage(String message, List<ChatMessage> history)
            throws Exception {

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured.");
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
    // APPEL COMMUN À GEMINI
    // ========================================

    private String callGemini(String prompt) throws Exception {

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured.");
        }

        JsonObject requestBody = new JsonObject();
        requestBody.addProperty("model", MODEL);
        requestBody.addProperty("input", prompt);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(API_URL))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(requestBody.toString()))
                .build();

        HttpResponse<String> response = httpClient.send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new RuntimeException(
                    "Gemini API error (" + response.statusCode() + "): "
                            + response.body()
            );
        }

        JsonObject responseBody = JsonParser.parseString(response.body())
                .getAsJsonObject();

        JsonArray steps = responseBody.getAsJsonArray("steps");

        if (steps != null) {
            for (int i = steps.size() - 1; i >= 0; i--) {

                JsonObject step = steps.get(i).getAsJsonObject();

                if (step.has("type")
                        && "model_output".equals(step.get("type").getAsString())
                        && step.has("content")) {

                    JsonArray content = step.getAsJsonArray("content");

                    for (int j = 0; j < content.size(); j++) {

                        JsonObject item = content.get(j).getAsJsonObject();

                        if (item.has("type")
                                && "text".equals(item.get("type").getAsString())
                                && item.has("text")) {

                            return item.get("text").getAsString();
                        }
                    }
                }
            }
        }

        throw new RuntimeException("No text response received from Gemini.");
    }
}
