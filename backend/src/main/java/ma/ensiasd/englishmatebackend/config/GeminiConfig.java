
package ma.ensiasd.englishmatebackend.config;

import io.github.cdimascio.dotenv.Dotenv;

public class GeminiConfig {

    private static final String ENV_DIRECTORY =
            System.getProperty(
                    "englishmate.env.dir",
                    System.getProperty("user.dir")
            );

    private static final Dotenv dotenv = Dotenv.configure()
            .directory(ENV_DIRECTORY)
            .ignoreIfMissing()
            .load();

    public static String getApiKey() {

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            apiKey = dotenv.get("GEMINI_API_KEY");
        }

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "GEMINI_API_KEY is missing. "
                            + "Check your environment variables or .env file."
            );
        }

        return apiKey;
    }
}
