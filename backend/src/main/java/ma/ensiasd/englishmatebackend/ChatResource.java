
package ma.ensiasd.englishmatebackend;

import jakarta.ws.rs.Path;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

import ma.ensiasd.englishmatebackend.chat.ChatRequest;
import ma.ensiasd.englishmatebackend.chat.GeminiService;

@Path("/chat")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ChatResource {

    private final GeminiService geminiService = new GeminiService();

    // ========================================
    // CONVERSATION CLASSIQUE
    // POST /api/chat
    // ========================================

    @POST
    public String sendMessage(ChatRequest request) throws Exception {

        String answer = geminiService.sendMessage(
                request.getMessage(),
                request.getHistory()
        );

        return answer;
    }

    // ========================================
    // CORRECTION GRAMMATICALE
    // POST /api/chat/correction
    // ========================================

    @POST
    @Path("/correction")
    public String correctMessage(ChatRequest request) throws Exception {

        String result = geminiService.correctMessage(
                request.getMessage()
        );

        return result;
    }

    // ========================================
    // TRADUCTION DU MESSAGE
    // POST /api/chat/translation
    // ========================================

    @POST
    @Path("/translation")
    public String translateMessage(ChatRequest request) throws Exception {

        String result = geminiService.translateMessage(
                request.getMessage(),
                request.getTargetLanguage()
        );

        return result;
    }

}
