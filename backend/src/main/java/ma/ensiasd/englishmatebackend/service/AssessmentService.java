
package ma.ensiasd.englishmatebackend.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.json.bind.Jsonb;
import jakarta.json.bind.JsonbBuilder;
import jakarta.transaction.Transactional;

import ma.ensiasd.englishmatebackend.entity.User;
import ma.ensiasd.englishmatebackend.entity.LearningProfile;
import ma.ensiasd.englishmatebackend.entity.AssessmentAttempt;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@ApplicationScoped
public class AssessmentService {

    @PersistenceContext(unitName = "EnglishMatePU")
    private EntityManager em;

    @Inject
    private GeminiService geminiService;

    private static final List<String> LEVELS =
            List.of("A1", "A2", "B1", "B2", "C1", "C2");

    private static final int PASSING_SCORE = 70;

    // =========================================================
    // 1. GENERATE ASSESSMENT
    // Le backend choisit automatiquement INITIAL ou LEVEL_UP.
    // =========================================================

    @Transactional
    public Map<String, Object> generateAssessment(Long userId)
            throws Exception {

        if (userId == null) {
            throw new IllegalArgumentException("User ID is required.");
        }

        User user = em.find(User.class, userId);

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        LearningProfile profile = findProfile(userId);

        // Détecter le niveau enregistré dans la base de données.
        String currentLevel = profile.getEnglishLevel();

        String mode;
        String targetLevel = null;

        // Aucun niveau enregistré : test initial.
        if (currentLevel == null || currentLevel.isBlank()) {

            mode = "INITIAL";

        } else {

            // Un niveau existe : test de progression.
            mode = "LEVEL_UP";

            currentLevel = currentLevel.trim().toUpperCase();

            if (!LEVELS.contains(currentLevel)) {
                throw new IllegalArgumentException(
                        "Current English level is invalid: " + currentLevel
                );
            }

            int index = LEVELS.indexOf(currentLevel);

            // C2 est le niveau maximum.
            if (index == LEVELS.size() - 1) {
                throw new IllegalArgumentException(
                        "You have already reached the highest level (C2)."
                );
            }

            // Déterminer automatiquement le niveau suivant.
            targetLevel = LEVELS.get(index + 1);
        }

        // Construire le prompt adapté au type de test.
        String prompt = buildPrompt(mode, targetLevel);

        // Générer un nouveau test avec Gemini.
        String generatedJson = geminiService.generateJson(prompt);

        Map<String, Object> testData = parseGeminiJson(
                generatedJson,
                "assessment generation"
        );

        validateGeneratedTest(testData);

        // Enregistrer la tentative.
        AssessmentAttempt attempt = new AssessmentAttempt();

        attempt.setUser(user);
        attempt.setMode(mode);
        attempt.setTargetLevel(targetLevel);
        attempt.setStatus("IN_PROGRESS");
        attempt.setTestData(generatedJson);

        em.persist(attempt);
        em.flush();

        // Ne jamais envoyer les bonnes réponses au frontend.
        Map<String, Object> safeTest = removeCorrectAnswers(testData);

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("attemptId", attempt.getId());
        result.put("mode", mode);
        result.put("currentLevel", currentLevel);
        result.put("targetLevel", targetLevel);
        result.put("sections", safeTest.get("sections"));

        return result;
    }

    private Map<String, Object> parseGeminiJson(
            String response,
            String operation
    ) {

        if (response == null || response.isBlank()) {
            throw new IllegalStateException(
                    "Gemini returned an empty response during " + operation
            );
        }

        String json = response.trim();

        // Supprimer les éventuelles balises Markdown.
        if (json.startsWith("```")) {
            json = json.replaceFirst("^```(?:json)?\\s*", "");
            json = json.replaceFirst("\\s*```$", "").trim();
        }

        // Récupérer l'objet JSON si Gemini ajoute du texte autour.
        int firstBrace = json.indexOf('{');
        int lastBrace = json.lastIndexOf('}');

        if (firstBrace < 0 || lastBrace <= firstBrace) {
            throw new IllegalStateException(
                    "Gemini did not return valid JSON during "
                            + operation + ". Response: "
                            + json.substring(0, Math.min(json.length(), 300))
            );
        }

        json = json.substring(firstBrace, lastBrace + 1);

        try (Jsonb jsonb = JsonbBuilder.create()) {

            Map<String, Object> parsed = jsonb.fromJson(
                    json,
                    Map.class
            );

            if (parsed == null || parsed.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini returned an empty JSON object during " + operation
                );
            }

            return parsed;

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to parse Gemini JSON during " + operation
                            + ". Details: " + e.getMessage(),
                    e
            );
        }
    }

    // =========================================================
    // 2. SUBMIT AND CORRECT ASSESSMENT
    // =========================================================

    @Transactional
    public Map<String, Object> submitAssessment(
            Long userId,
            Long attemptId,
            Map<String, Object> answers,
            String writingAnswer
    ) throws Exception {

        if (userId == null || attemptId == null) {
            throw new IllegalArgumentException(
                    "User ID and attempt ID are required."
            );
        }

        if (answers == null) {
            throw new IllegalArgumentException("Answers are required.");
        }

        AssessmentAttempt attempt = em.find(
                AssessmentAttempt.class,
                attemptId
        );

        if (attempt == null) {
            throw new IllegalArgumentException("Assessment not found.");
        }

        // Vérifier que le test appartient à cet utilisateur.
        if (attempt.getUser() == null
                || attempt.getUser().getId() == null
                || !attempt.getUser().getId().equals(userId)) {

            throw new IllegalArgumentException(
                    "You are not allowed to submit this assessment."
            );
        }

        // Empêcher la soumission plusieurs fois.
        if (!"IN_PROGRESS".equals(attempt.getStatus())) {
            throw new IllegalArgumentException(
                    "This assessment has already been submitted."
            );
        }

        if (writingAnswer == null || writingAnswer.isBlank()) {
            throw new IllegalArgumentException(
                    "Writing answer is required."
            );
        }

        Map<String, Object> testData;

        try (Jsonb jsonb = JsonbBuilder.create()) {
            testData = jsonb.fromJson(
                    attempt.getTestData(),
                    Map.class
            );
        }

        if (!(testData.get("sections") instanceof List<?> sections)) {
            throw new IllegalStateException(
                    "Invalid assessment data."
            );
        }

        int correctAnswers = 0;
        int totalQuestions = 0;

        String writingInstruction = null;

        // Corriger Grammar et Reading.
        for (Object sectionObject : sections) {

            Map<String, Object> section = toMap(sectionObject);

            String type = String.valueOf(section.get("type"));

            if ("WRITING".equals(type)) {
                writingInstruction = String.valueOf(
                        section.get("instruction")
                );
                continue;
            }

            if (!"GRAMMAR".equals(type) && !"READING".equals(type)) {
                continue;
            }

            Object questionsObject = section.get("questions");

            if (!(questionsObject instanceof List<?> questions)) {
                throw new IllegalStateException(
                        "Invalid questions in generated assessment."
                );
            }

            for (Object questionObject : questions) {

                Map<String, Object> question = toMap(questionObject);

                String questionId = String.valueOf(question.get("id"));

                Object correctObject = question.get("correctAnswer");
                Object userAnswerObject = answers.get(questionId);

                if (!(correctObject instanceof Number)
                        || !(userAnswerObject instanceof Number)) {

                    throw new IllegalArgumentException(
                            "Missing or invalid answer for question " + questionId
                    );
                }

                int correctIndex = ((Number) correctObject).intValue();
                int selectedIndex = ((Number) userAnswerObject).intValue();

                Object optionsObject = question.get("options");

                if (!(optionsObject instanceof List<?> options)
                        || correctIndex < 0
                        || correctIndex >= options.size()
                        || selectedIndex < 0
                        || selectedIndex >= options.size()) {

                    throw new IllegalStateException(
                            "Invalid options or answer index."
                    );
                }

                totalQuestions++;

                if (correctIndex == selectedIndex) {
                    correctAnswers++;
                }
            }
        }

        // Le test contient 5 Grammar + 5 Reading.
        if (totalQuestions != 10) {
            throw new IllegalStateException(
                    "The assessment must contain exactly 10 multiple-choice questions."
            );
        }

        if (writingInstruction == null) {
            throw new IllegalStateException(
                    "Writing section is missing."
            );
        }

        // Chaque bonne réponse vaut 5 points.
        int mcqScore = correctAnswers * 5;

        // Évaluer la rédaction avec Gemini.
        Map<String, Object> writingEvaluation =
                evaluateWriting(writingInstruction, writingAnswer);

        int writingScore =
                ((Number) writingEvaluation.get("score")).intValue();

        // Score final sur 100.
        int finalScore = mcqScore + writingScore;

        // Sauvegarder les réponses de l'utilisateur.
        Map<String, Object> submittedData = new LinkedHashMap<>();

        submittedData.put("answers", answers);
        submittedData.put("writingAnswer", writingAnswer);

        String userAnswersJson;

        try (Jsonb jsonb = JsonbBuilder.create()) {
            userAnswersJson = jsonb.toJson(submittedData);
        }

        attempt.setUserAnswers(userAnswersJson);
        attempt.setScore(finalScore);
        attempt.setCompletedAt(LocalDateTime.now());
        attempt.setStatus("COMPLETED");

        LearningProfile profile = findProfile(userId);
        String previousLevel = profile.getEnglishLevel();

        String resultingLevel;
        boolean passed;

        if ("INITIAL".equals(attempt.getMode())) {

            // Déterminer le niveau initial selon le score.
            resultingLevel = determineInitialLevel(finalScore);

            profile.setEnglishLevel(resultingLevel);
            profile.setPlacementTestCompleted(true);

            passed = true;

        } else if ("LEVEL_UP".equals(attempt.getMode())) {

            // Vérifier le seuil de réussite.
            passed = finalScore >= PASSING_SCORE;

            if (passed) {

                // Vérifier que le niveau cible est bien le suivant.
                String currentLevel = profile.getEnglishLevel();

                if (currentLevel == null
                        || !LEVELS.contains(currentLevel)
                        || LEVELS.indexOf(currentLevel) + 1
                        >= LEVELS.size()
                        || !LEVELS.get(LEVELS.indexOf(currentLevel) + 1)
                        .equals(attempt.getTargetLevel())) {

                    throw new IllegalStateException(
                            "Your current level has changed. Please generate a new test."
                    );
                }

                resultingLevel = attempt.getTargetLevel();
                profile.setEnglishLevel(resultingLevel);

            } else {

                // Échec : garder le niveau actuel.
                resultingLevel = profile.getEnglishLevel();
            }

        } else {

            throw new IllegalStateException(
                    "Unknown assessment mode."
            );
        }

        attempt.setPassed(passed);
        attempt.setResultingLevel(resultingLevel);

        em.merge(profile);
        em.merge(attempt);

        // Préparer le résultat envoyé au frontend.
        Map<String, Object> result = new LinkedHashMap<>();

        result.put("attemptId", attempt.getId());
        result.put("mode", attempt.getMode());
        result.put("score", finalScore);
        result.put("maxScore", 100);

        result.put("mcqCorrect", correctAnswers);
        result.put("mcqTotal", totalQuestions);
        result.put("mcqScore", mcqScore);

        result.put("writingScore", writingScore);
        result.put("writingMaxScore", 50);

        result.put("writingFeedback", writingEvaluation.get("feedback"));

        result.put("passed", passed);
        result.put("resultingLevel", resultingLevel);
        result.put("currentLevel", previousLevel);
        return result;
    }

    // =========================================================
    // 3. EVALUATE WRITING WITH GEMINI
    // =========================================================

    private Map<String, Object> evaluateWriting(
            String instruction,
            String writingAnswer
    ) throws Exception {

        int wordCount = writingAnswer.trim().split("\\s+").length;

        String prompt = """
                You are a professional English language examiner.

                Evaluate the learner's writing carefully.

                WRITING TASK:
                %s

                LEARNER'S ANSWER:
                %s

                WORD COUNT:
                %d

                Give a score out of 50 using this rubric:

                1. Grammar accuracy: 0 to 15 points.
                2. Vocabulary range and accuracy: 0 to 10 points.
                3. Coherence and organization: 0 to 10 points.
                4. Task fulfillment and clarity: 0 to 15 points.

                Important rules:
                - Evaluate the actual quality of the writing.
                - Do not give a high score just because the answer is long.
                - Consider grammar mistakes and vocabulary limitations.
                - Consider whether the learner answered the requested task.
                - Be fair and consistent.
                - Do not invent errors that are not present.
                - The total score must be between 0 and 50.

                Return ONLY valid JSON in this format:

                {
                  "score": 35,
                  "feedback": "Short and constructive feedback."
                }
                """.formatted(instruction, writingAnswer, wordCount);

        String response = geminiService.generateJson(prompt);

        Map<String, Object> evaluation = parseGeminiJson(
                response,
                "writing evaluation"
        );

        if (evaluation == null
                || !(evaluation.get("score") instanceof Number)) {

            throw new IllegalStateException(
                    "Gemini returned an invalid writing evaluation."
            );
        }

        int score = ((Number) evaluation.get("score")).intValue();

        if (score < 0 || score > 50) {
            throw new IllegalStateException(
                    "Gemini returned a writing score outside the allowed range."
            );
        }

        if (evaluation.get("feedback") == null) {
            evaluation.put("feedback", "Writing evaluation completed.");
        }

        return evaluation;
    }

    // =========================================================
    // 4. DETERMINE INITIAL CEFR LEVEL
    // =========================================================

    private String determineInitialLevel(int score) {

        if (score < 30) {
            return "A1";
        }

        if (score < 45) {
            return "A2";
        }

        if (score < 60) {
            return "B1";
        }

        if (score < 75) {
            return "B2";
        }

        if (score < 90) {
            return "C1";
        }

        return "C2";
    }

    // =========================================================
    // 5. FIND LEARNING PROFILE
    // =========================================================

    private LearningProfile findProfile(Long userId) {

        return em.createQuery(
                        "SELECT lp FROM LearningProfile lp WHERE lp.user.id = :userId",
                        LearningProfile.class
                )
                .setParameter("userId", userId)
                .getResultStream()
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Learning profile not found."
                        )
                );
    }

    // =========================================================
    // 6. VALIDATE GENERATED TEST
    // =========================================================

    private void validateGeneratedTest(Map<String, Object> testData) {

        if (testData == null
                || !(testData.get("sections") instanceof List<?> sections)) {

            throw new IllegalStateException(
                    "Gemini generated an invalid assessment."
            );
        }

        int grammarCount = 0;
        int readingCount = 0;
        int writingCount = 0;

        for (Object sectionObject : sections) {

            Map<String, Object> section = toMap(sectionObject);

            String type = String.valueOf(section.get("type"));

            if ("GRAMMAR".equals(type) || "READING".equals(type)) {

                Object questionsObject = section.get("questions");

                if (!(questionsObject instanceof List<?> questions)) {
                    throw new IllegalStateException(
                            "Generated questions are invalid."
                    );
                }

                if ("GRAMMAR".equals(type)) {
                    grammarCount += questions.size();
                } else {
                    readingCount += questions.size();
                }

                for (Object questionObject : questions) {

                    Map<String, Object> question = toMap(questionObject);

                    if (question.get("id") == null
                            || !(question.get("correctAnswer") instanceof Number)
                            || !(question.get("options") instanceof List<?> options)
                            || options.size() != 4) {

                        throw new IllegalStateException(
                                "A generated question is invalid."
                        );
                    }

                    int correctIndex =
                            ((Number) question.get("correctAnswer")).intValue();

                    if (correctIndex < 0 || correctIndex > 3) {
                        throw new IllegalStateException(
                                "A correct answer index is invalid."
                        );
                    }
                }

            } else if ("WRITING".equals(type)) {

                writingCount++;

                if (section.get("instruction") == null) {
                    throw new IllegalStateException(
                            "Writing instruction is missing."
                    );
                }
            }
        }

        if (grammarCount != 5 || readingCount != 5 || writingCount != 1) {
            throw new IllegalStateException(
                    "Generated assessment must contain 5 Grammar questions, "
                            + "5 Reading questions and 1 Writing task."
            );
        }
    }

    // =========================================================
    // 7. CONVERT JSON MAP
    // =========================================================

    private Map<String, Object> toMap(Object object) {

        if (!(object instanceof Map<?, ?> original)) {
            throw new IllegalStateException("Invalid JSON object.");
        }

        Map<String, Object> converted = new LinkedHashMap<>();

        for (Map.Entry<?, ?> entry : original.entrySet()) {
            converted.put(
                    String.valueOf(entry.getKey()),
                    entry.getValue()
            );
        }

        return converted;
    }

    // =========================================================
    // 8. REMOVE CORRECT ANSWERS BEFORE SENDING TO REACT
    // =========================================================

    private Map<String, Object> removeCorrectAnswers(
            Map<String, Object> original
    ) {

        Map<String, Object> safe = new LinkedHashMap<>();

        for (Map.Entry<String, Object> entry : original.entrySet()) {

            String key = entry.getKey();

            if ("correctAnswer".equals(key)) {
                continue;
            }

            safe.put(key, removeCorrectAnswersFromValue(entry.getValue()));
        }

        return safe;
    }

    private Object removeCorrectAnswersFromValue(Object value) {

        if (value instanceof Map<?, ?> map) {

            Map<String, Object> converted = toMap(map);

            return removeCorrectAnswers(converted);

        } else if (value instanceof List<?> list) {

            List<Object> safeList = new ArrayList<>();

            for (Object item : list) {
                safeList.add(removeCorrectAnswersFromValue(item));
            }

            return safeList;
        }

        return value;
    }

    // =========================================================
    // 9. BUILD GEMINI PROMPTS
    // =========================================================

    private String buildPrompt(String mode, String targetLevel) {

        if ("INITIAL".equals(mode)) {

            return """
                    You are an expert English language assessment designer.

                    Generate a completely new English placement test.
                    The purpose is to estimate the learner's CEFR level
                    from A1 to C2.

                    The test must contain exactly three sections:

                    1. GRAMMAR:
                       - Generate exactly 5 multiple-choice questions.
                       - Questions must cover different grammar topics.
                       - Include a range of difficulties from A1 to C2.

                    2. READING:
                       - Generate one original reading passage.
                       - Generate exactly 5 comprehension questions.
                       - Use different question types.

                    3. WRITING:
                       - Generate one writing task.
                       - Ask the learner to write approximately 100 words.
                       - The task should help evaluate vocabulary,
                         grammar, coherence and communication.

                    Return ONLY valid JSON using this structure:

                    {
                      "sections": [
                        {
                          "type": "GRAMMAR",
                          "questions": [
                            {
                              "id": "g1",
                              "question": "Question text",
                              "options": ["A", "B", "C", "D"],
                              "correctAnswer": 0
                            }
                          ]
                        },
                        {
                          "type": "READING",
                          "passage": "Original reading passage",
                          "questions": [
                            {
                              "id": "r1",
                              "question": "Question text",
                              "options": ["A", "B", "C", "D"],
                              "correctAnswer": 1
                            }
                          ]
                        },
                        {
                          "type": "WRITING",
                          "instruction": "Writing instructions",
                          "minimumWords": 80,
                          "maximumWords": 120
                        }
                      ]
                    }

                    IMPORTANT:
                    - Generate exactly 5 Grammar and 5 Reading questions.
                    - correctAnswer must be an integer from 0 to 3.
                    - Every question must have 4 options.
                    - Every question must have a unique ID.
                    - Do not include explanations.
                    - Do not include Markdown or text outside the JSON.
                    - Generate original questions.
                    """;
        }

        return """
                You are an expert CEFR English assessment designer.

                Generate a completely new English test for CEFR level %s.

                The learner's current level is the level immediately
                below the target level.

                IMPORTANT:
                - Evaluate whether the learner has mastered the target level.
                - All questions must be appropriate to the target CEFR level.
                - Do not include questions from much lower levels just to
                  make the test easier.
                - Use realistic vocabulary, grammar and reading complexity
                  for the target level.

                The test must contain exactly three sections:

                1. GRAMMAR:
                   - Generate exactly 5 multiple-choice questions.
                   - Cover different grammar topics appropriate
                     to the target level.

                2. READING:
                   - Generate one original reading passage.
                   - Generate exactly 5 comprehension questions.
                   - The passage must be appropriate to the target level.

                3. WRITING:
                   - Generate one writing task.
                   - Ask the learner to write approximately 120 words.
                   - Evaluate vocabulary, grammar, coherence and fluency.

                Return ONLY valid JSON using this structure:

                {
                  "sections": [
                    {
                      "type": "GRAMMAR",
                      "questions": [
                        {
                          "id": "g1",
                          "question": "Question text",
                          "options": ["A", "B", "C", "D"],
                          "correctAnswer": 0
                        }
                      ]
                    },
                    {
                      "type": "READING",
                      "passage": "Original reading passage",
                      "questions": [
                        {
                          "id": "r1",
                          "question": "Question text",
                          "options": ["A", "B", "C", "D"],
                          "correctAnswer": 1
                        }
                      ]
                    },
                    {
                      "type": "WRITING",
                      "instruction": "Writing instructions",
                      "minimumWords": 100,
                      "maximumWords": 150
                    }
                  ]
                }

                IMPORTANT:
                - Generate exactly 5 Grammar and 5 Reading questions.
                - correctAnswer must be an integer from 0 to 3.
                - Every question must have 4 options.
                - Every question must have a unique ID.
                - Do not include explanations.
                - Do not include Markdown or text outside the JSON.
                """.formatted(targetLevel);
    }
}
