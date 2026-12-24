
package ma.ensiasd.englishmatebackend.voice;

import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import ma.ensiasd.englishmatebackend.config.GroqConfig;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

public class GroqService {

    private static final String GROQ_URL =
            "https://api.groq.com/openai/v1/audio/transcriptions";

    private static final String MODEL = "whisper-large-v3-turbo";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    public String transcribe(byte[] audioData, String fileName,
                             String contentType) throws Exception {

        if (audioData == null || audioData.length == 0) {
            throw new IllegalArgumentException("Audio file is empty.");
        }

        if (fileName == null || fileName.isBlank()) {
            fileName = "recording.webm";
        }

        if (contentType == null || contentType.isBlank()) {
            contentType = "audio/webm";
        }

        String boundary = "----GroqBoundary" + UUID.randomUUID();

        StringBuilder body = new StringBuilder();

        body.append("--").append(boundary).append("\r\n")
                .append("Content-Disposition: form-data; name=\"model\"\r\n\r\n")
                .append(MODEL).append("\r\n");

        body.append("--").append(boundary).append("\r\n")
                .append("Content-Disposition: form-data; name=\"response_format\"\r\n\r\n")
                .append("json").append("\r\n");

        body.append("--").append(boundary).append("\r\n")
                .append("Content-Disposition: form-data; name=\"file\"; filename=\"")
                .append(fileName.replace("\"", ""))
                .append("\"\r\n")
                .append("Content-Type: ").append(contentType)
                .append("\r\n\r\n");

        byte[] prefix = body.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        byte[] suffix = ("\r\n--" + boundary + "--\r\n")
                .getBytes(java.nio.charset.StandardCharsets.UTF_8);

        byte[] multipartBody = new byte[
                prefix.length + audioData.length + suffix.length
                ];

        System.arraycopy(prefix, 0, multipartBody, 0, prefix.length);
        System.arraycopy(audioData, 0, multipartBody, prefix.length, audioData.length);
        System.arraycopy(suffix, 0, multipartBody,
                prefix.length + audioData.length, suffix.length);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GROQ_URL))
                .timeout(Duration.ofSeconds(90))
                .header("Authorization", "Bearer " + GroqConfig.getApiKey())
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(multipartBody))
                .build();

        HttpResponse<String> response = httpClient.send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new RuntimeException(
                    "Groq API error (" + response.statusCode() + "). "
                            + response.body()
            );
        }

        JsonObject responseBody = JsonParser
                .parseString(response.body())
                .getAsJsonObject();

        if (!responseBody.has("text")) {
            throw new RuntimeException("No transcription received from Groq.");
        }

        return responseBody.get("text").getAsString().trim();
    }
}
