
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

    public String analyzeImage(
            String imageBase64,
            String mimeType,
            String question,
            String learnerName
    ) throws Exception {
        System.out.println("DEBUG 1: analyzeImage entered");

        // 1. Vérifier les données reçues

        if (imageBase64 == null || imageBase64.isBlank()) {
            throw new IllegalArgumentException(
                    "Image is required."
            );
        }

        if (mimeType == null ||
                !List.of("image/jpeg", "image/png", "image/webp")
                        .contains(mimeType)) {

            throw new IllegalArgumentException(
                    "Unsupported image format."
            );
        }

        System.out.println("DEBUG 2: Image validation completed");

        // 2. Récupérer la clé API

        System.out.println("DEBUG 3: Before getting Gemini API key");

        String apiKey = GeminiConfig.getApiKey();

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Gemini API key is missing."
            );
        }

        System.out.println("DEBUG 4: Gemini API key loaded");

        // 3. Préparer le prompt

        // 3. Préparer le prompt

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
        - Do not use asterisks (*), hashtags (#), or backticks (`).
        - Do not use horizontal separators (---).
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

        // 4. Préparer le contenu texte

        Map<String, Object> textPart = Map.of(
                "text", prompt
        );

        // 5. Préparer le contenu image

        Map<String, Object> imagePart = Map.of(
                "inlineData", Map.of(
                        "mimeType", mimeType,
                        "data", imageBase64
                )
        );

        Map<String, Object> content = Map.of(
                "parts", List.of(textPart, imagePart)
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(content)
        );

        // 6. Préparer et envoyer la requête

        try (Jsonb jsonb = JsonbBuilder.create()) {

            String json = jsonb.toJson(requestBody);

            System.out.println("DEBUG 5: JSON serialization completed");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GEMINI_URL))
                    .timeout(Duration.ofSeconds(90))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            System.out.println("DEBUG 6: HTTP request created");

            // 7. Envoyer avec plusieurs tentatives

            for (int attempt = 1;
                 attempt <= MAX_ATTEMPTS;
                 attempt++) {

                try {

                    System.out.println(
                            "Gemini image analysis attempt "
                                    + attempt + "/" + MAX_ATTEMPTS
                    );

                    HttpResponse<String> response = client.send(
                            request,
                            HttpResponse.BodyHandlers.ofString()
                    );

                    int status = response.statusCode();

                    System.out.println(
                            "DEBUG: Gemini HTTP status = " + status
                    );

                    // 8. Gérer les erreurs temporaires

                    if (status == 429 || status >= 500) {

                        System.err.println(
                                "Gemini temporary error: HTTP " + status
                        );

                        System.err.println(response.body());

                        if (attempt < MAX_ATTEMPTS) {
                            waitBeforeRetry(attempt);
                            continue;
                        }

                        throw new IllegalStateException(
                                "Gemini is temporarily unavailable. "
                                        + "Please try again later."
                        );
                    }

                    // 9. Gérer les autres erreurs HTTP

                    if (status < 200 || status >= 300) {

                        System.err.println(
                                "Gemini API error: HTTP " + status
                        );

                        System.err.println(response.body());

                        throw new IllegalStateException(
                                "Gemini API returned HTTP " + status
                        );
                    }

                    // 10. Lire la réponse JSON

                    Map<?, ?> result = jsonb.fromJson(
                            response.body(),
                            Map.class
                    );

                    List<?> candidates =
                            (List<?>) result.get("candidates");

                    if (candidates == null || candidates.isEmpty()) {

                        System.err.println(
                                "Gemini response: " + response.body()
                        );

                        throw new IllegalStateException(
                                "Gemini returned no response."
                        );
                    }

                    Map<?, ?> candidate =
                            (Map<?, ?>) candidates.get(0);

                    Map<?, ?> responseContent =
                            (Map<?, ?>) candidate.get("content");

                    if (responseContent == null) {
                        throw new IllegalStateException(
                                "Gemini response content is missing."
                        );
                    }

                    List<?> parts =
                            (List<?>) responseContent.get("parts");

                    if (parts == null || parts.isEmpty()) {
                        throw new IllegalStateException(
                                "Gemini returned no text."
                        );
                    }

                    // 11. Extraire la réponse textuelle

                    StringBuilder answer = new StringBuilder();

                    for (Object part : parts) {

                        Map<?, ?> partMap = (Map<?, ?>) part;

                        Object text = partMap.get("text");

                        if (text instanceof String) {
                            answer.append(text);
                        }
                    }

                    if (answer.isEmpty()) {
                        throw new IllegalStateException(
                                "Gemini returned an empty answer."
                        );
                    }

                    System.out.println(
                            "DEBUG: Gemini answer received successfully"
                    );

                    return answer.toString();

                } catch (HttpTimeoutException e) {

                    System.err.println(
                            "Gemini request timeout on attempt "
                                    + attempt
                    );

                    if (attempt == MAX_ATTEMPTS) {
                        throw new IllegalStateException(
                                "Gemini request timed out. "
                                        + "Please try again later.",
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

    // 12. Attendre avant de réessayer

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
