
package ma.ensiasd.englishmatebackend.voice;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.HeaderParam;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import com.google.gson.JsonObject;

@Path("/transcribe")
@Produces(MediaType.APPLICATION_JSON)
public class GroqResource {

    private final GroqService groqService = new GroqService();

    @POST
    @Consumes("*/*")
    public Response transcribe(
            byte[] audioData,
            @HeaderParam("Content-Type") String contentType
    ) {

        try {
            String transcription = groqService.transcribe(
                    audioData,
                    "recording.webm",
                    contentType
            );

            JsonObject result = new JsonObject();
            result.addProperty("text", transcription);

            return Response.ok(result.toString()).build();

        } catch (Exception e) {
            e.printStackTrace();

            JsonObject error = new JsonObject();
            error.addProperty(
                    "error",
                    "Audio transcription failed: " + e.getMessage()
            );

            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(error.toString())
                    .build();
        }
    }
}
