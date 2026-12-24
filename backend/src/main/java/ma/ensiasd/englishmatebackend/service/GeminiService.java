
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;
import ma.ensiasd.englishmatebackend.config.GeminiConfig;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@ApplicationScoped
public class GeminiService {

    private static final String MODEL = "gemini-3.5-flash-lite";

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
                    + MODEL + ":generateContent";

    private static final int MAX_ATTEMPTS = 3;

    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    // =====================================================
    // GENERATE TEXT / JSON
    // =====================================================

    public String generateJson(String prompt) throws Exception {

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException("Prompt is required.");
        }

        String apiKey = GeminiConfig.getApiKey();

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Gemini API key is missing.");
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", prompt)
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.2,
                        "maxOutputTokens", 8192
                )
        );

        try (Jsonb jsonb = JsonbBuilder.create()) {

            String requestJson = jsonb.toJson(requestBody);

            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

                try {
                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(GEMINI_URL))
                            .timeout(Duration.ofSeconds(120))
                            .header("Content-Type", "application/json")
                            .header("x-goog-api-key", apiKey)
                            .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                            .build();

                    HttpResponse<String> response = client.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

                    int status = response.statusCode();

                    if (status == 429 || status >= 500) {
                        System.err.println(
                                "Gemini temporary error HTTP " + status
                                        + ": " + response.body()
                        );

                        if (attempt < MAX_ATTEMPTS) {
                            waitBeforeRetry(attempt);
                            continue;
                        }

                        throw new IllegalStateException(
                                "Gemini is temporarily unavailable. Please try again."
                        );
                    }

                    if (status < 200 || status >= 300) {
                        System.err.println(
                                "Gemini API error HTTP " + status
                                        + ": " + response.body()
                        );

                        throw new IllegalStateException(
                                "Gemini API returned HTTP " + status
                                        + ". Check the backend console for details."
                        );
                    }

                    Map<?, ?> result = jsonb.fromJson(
                            response.body(),
                            Map.class
                    );

                    Object candidatesObject = result.get("candidates");

                    if (!(candidatesObject instanceof List<?> candidates)
                            || candidates.isEmpty()) {

                        Object promptFeedback = result.get("promptFeedback");

                        throw new IllegalStateException(
                                "Gemini returned no candidates. Details: "
                                        + String.valueOf(promptFeedback)
                        );
                    }

                    Map<?, ?> candidate = (Map<?, ?>) candidates.get(0);

                    Object finishReason = candidate.get("finishReason");

                    Map<?, ?> responseContent =
                            (Map<?, ?>) candidate.get("content");

                    if (responseContent == null) {
                        throw new IllegalStateException(
                                "Gemini response content is missing. Finish reason: "
                                        + finishReason
                        );
                    }

                    Object partsObject = responseContent.get("parts");

                    if (!(partsObject instanceof List<?> parts)) {
                        throw new IllegalStateException(
                                "Gemini returned no text parts."
                        );
                    }

                    StringBuilder answer = new StringBuilder();

                    for (Object part : parts) {
                        if (part instanceof Map<?, ?> partMap) {
                            Object text = partMap.get("text");

                            if (text instanceof String textValue) {
                                answer.append(textValue);
                            }
                        }
                    }

                    String generatedText = answer.toString().trim();

                    if (generatedText.isBlank()) {
                        throw new IllegalStateException(
                                "Gemini returned an empty answer. Finish reason: "
                                        + finishReason
                        );
                    }

                    System.out.println(
                            "Gemini response received. Finish reason: "
                                    + finishReason
                    );

                    return generatedText;

                } catch (HttpTimeoutException e) {

                    System.err.println(
                            "Gemini timeout on attempt " + attempt
                    );

                    if (attempt == MAX_ATTEMPTS) {
                        throw new IllegalStateException(
                                "Gemini request timed out. Please try again.",
                                e
                        );
                    }

                    waitBeforeRetry(attempt);
                }
            }
        }

        throw new IllegalStateException("Gemini generation failed.");
    }

    // =====================================================
    // ANALYZE IMAGE
    // =====================================================

    public String analyzeImage(
            String imageBase64,
            String mimeType,
            String question,
            String learnerName
    ) throws Exception {

        System.out.println("DEBUG: analyzeImage entered");

        if (imageBase64 == null || imageBase64.isBlank()) {
            throw new IllegalArgumentException("Image is required.");
        }

        if (mimeType == null
                || !List.of("image/jpeg", "image/png", "image/webp")
                .contains(mimeType)) {

            throw new IllegalArgumentException(
                    "Unsupported image format."
            );
        }

        String apiKey = GeminiConfig.getApiKey();

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Gemini API key is missing."
            );
        }

        String name = learnerName == null || learnerName.isBlank()
                ? "the learner"
                : learnerName;

        String prompt = """
                You are a friendly and professional English learning tutor.

                The learner's first name is %s.
                Address the learner naturally when appropriate.
                Do not repeat the learner's name in every response.

                Analyze the shared screen image and help the learner
                understand the displayed content.

                Response formatting rules:
                - Use clear and simple English.
                - Use normal text characters only.
                - Do not use Markdown formatting.
                - Do not use asterisks, hashtags, or backticks.
                - Do not use horizontal separators.
                - Do not use decorative symbols or emojis.
                - Do not use LaTeX formatting.
                - Use short and well-organized paragraphs.
                - Use numbered lists only when necessary.
                - Write mathematical expressions using normal text.
                - Keep the explanation clear and easy to read.

                If the learner asks a question, answer directly.
                If the image contains an English exercise,
                explain the solution step by step.

                Learner's question: %s
                """.formatted(
                name,
                question == null || question.isBlank()
                        ? "Explain what is displayed."
                        : question
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", prompt),
                                        Map.of(
                                                "inlineData", Map.of(
                                                        "mimeType", mimeType,
                                                        "data", imageBase64
                                                )
                                        )
                                )
                        )
                )
        );

        try (Jsonb jsonb = JsonbBuilder.create()) {

            String requestJson = jsonb.toJson(requestBody);

            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

                try {
                    HttpRequest request = HttpRequest.newBuilder()
                            .uri(URI.create(GEMINI_URL))
                            .timeout(Duration.ofSeconds(90))
                            .header("Content-Type", "application/json")
                            .header("x-goog-api-key", apiKey)
                            .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                            .build();

                    HttpResponse<String> response = client.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

                    int status = response.statusCode();

                    System.out.println(
                            "Gemini image analysis HTTP status: " + status
                    );

                    if (status == 429 || status >= 500) {
                        System.err.println(response.body());

                        if (attempt < MAX_ATTEMPTS) {
                            waitBeforeRetry(attempt);
                            continue;
                        }

                        throw new IllegalStateException(
                                "Gemini is temporarily unavailable. Please try again."
                        );
                    }

                    if (status < 200 || status >= 300) {
                        System.err.println(response.body());

                        throw new IllegalStateException(
                                "Gemini API returned HTTP " + status
                        );
                    }

                    Map<?, ?> result = jsonb.fromJson(
                            response.body(),
                            Map.class
                    );

                    Object candidatesObject = result.get("candidates");

                    if (!(candidatesObject instanceof List<?> candidates)
                            || candidates.isEmpty()) {
                        throw new IllegalStateException(
                                "Gemini returned no image analysis response."
                        );
                    }

                    Map<?, ?> candidate = (Map<?, ?>) candidates.get(0);
                    Map<?, ?> responseContent =
                            (Map<?, ?>) candidate.get("content");

                    if (responseContent == null
                            || !(responseContent.get("parts") instanceof List<?> parts)) {
                        throw new IllegalStateException(
                                "Gemini image response content is missing."
                        );
                    }

                    StringBuilder answer = new StringBuilder();

                    for (Object part : parts) {
                        if (part instanceof Map<?, ?> partMap) {
                            Object text = partMap.get("text");

                            if (text instanceof String textValue) {
                                answer.append(textValue);
                            }
                        }
                    }

                    String finalAnswer = answer.toString().trim();

                    if (finalAnswer.isBlank()) {
                        throw new IllegalStateException(
                                "Gemini returned an empty image analysis."
                        );
                    }

                    System.out.println(
                            "Gemini image analysis completed successfully."
                    );

                    return finalAnswer;

                } catch (HttpTimeoutException e) {

                    if (attempt == MAX_ATTEMPTS) {
                        throw new IllegalStateException(
                                "Gemini image analysis timed out.",
                                e
                        );
                    }

                    waitBeforeRetry(attempt);
                }
            }
        }

        throw new IllegalStateException(
                "Gemini image analysis failed."
        );
    }

    // =====================================================
    // RETRY DELAY
    // =====================================================

    private void waitBeforeRetry(int attempt)
            throws InterruptedException {

        long delay = attempt * 2000L;

        System.out.println(
                "Retrying Gemini request in "
                        + delay / 1000 + " seconds..."
        );

        Thread.sleep(delay);
    }
}
