
package ma.ensiasd.englishmatebackend.resource;

import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import ma.ensiasd.englishmatebackend.service.AssessmentService;

import java.util.Map;

@Path("/assessment")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AssessmentResource {

    @Inject
    private AssessmentService assessmentService;

    // =====================================================
    // 1. GENERATE ASSESSMENT
    // POST /api/assessment/generate
    // =====================================================

    @POST
    @Path("/generate")
    public Response generateAssessment(
            GenerateAssessmentRequest request
    ) {

        try {

            if (request == null || request.getUserId() == null) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(Map.of("message", "User ID is required."))
                        .build();
            }

            // Le backend détermine automatiquement le mode.
            Map<String, Object> result =
                    assessmentService.generateAssessment(
                            request.getUserId()
                    );

            return Response.ok(result).build();

        } catch (IllegalArgumentException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("message", e.getMessage()))
                    .build();

        } catch (Exception e) {

            e.printStackTrace();

            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of(
                            "message",
                            "Unable to generate the assessment. Please try again."
                    ))
                    .build();
        }
    }

    // =====================================================
    // 2. SUBMIT ASSESSMENT
    // POST /api/assessment/submit
    // =====================================================

    @POST
    @Path("/submit")
    public Response submitAssessment(
            SubmitAssessmentRequest request
    ) {

        try {

            if (request == null
                    || request.getUserId() == null
                    || request.getAttemptId() == null
                    || request.getAnswers() == null
                    || request.getWritingAnswer() == null) {

                return Response.status(Response.Status.BAD_REQUEST)
                        .entity(Map.of(
                                "message",
                                "User ID, attempt ID, answers and writing answer are required."
                        ))
                        .build();
            }

            Map<String, Object> result =
                    assessmentService.submitAssessment(
                            request.getUserId(),
                            request.getAttemptId(),
                            request.getAnswers(),
                            request.getWritingAnswer()
                    );

            return Response.ok(result).build();

        } catch (IllegalArgumentException e) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("message", e.getMessage()))
                    .build();

        } catch (Exception e) {

            e.printStackTrace();

            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(Map.of(
                            "message",
                            "Unable to evaluate the assessment. Please try again."
                    ))
                    .build();
        }
    }

    // =====================================================
    // 3. GENERATE REQUEST DTO
    // =====================================================

    public static class GenerateAssessmentRequest {

        private Long userId;

        public GenerateAssessmentRequest() {
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }
    }

    // =====================================================
    // 4. SUBMIT REQUEST DTO
    // =====================================================

    public static class SubmitAssessmentRequest {

        private Long userId;
        private Long attemptId;
        private Map<String, Object> answers;
        private String writingAnswer;

        public SubmitAssessmentRequest() {
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getAttemptId() {
            return attemptId;
        }

        public void setAttemptId(Long attemptId) {
            this.attemptId = attemptId;
        }

        public Map<String, Object> getAnswers() {
            return answers;
        }

        public void setAnswers(Map<String, Object> answers) {
            this.answers = answers;
        }

        public String getWritingAnswer() {
            return writingAnswer;
        }

        public void setWritingAnswer(String writingAnswer) {
            this.writingAnswer = writingAnswer;
        }
    }
}
