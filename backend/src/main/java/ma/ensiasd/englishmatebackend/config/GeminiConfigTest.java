
package ma.ensiasd.englishmatebackend.config;

public class GeminiConfigTest {

    public static void main(String[] args) {

        System.out.println("Java working directory: "
                + System.getProperty("user.dir"));

        try {
            String apiKey = GeminiConfig.getApiKey();

            System.out.println("SUCCESS: Gemini API key loaded!");

        } catch (Exception e) {
            System.out.println("ERROR: " + e.getMessage());
        }
    }
}
