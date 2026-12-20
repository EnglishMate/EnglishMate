import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PlacementTest.css';

const questions = [
    {
        question: "Choose the correct sentence:",
        options: [
            "She go to school every day.",
            "She goes to school every day.",
            "She going to school every day.",
            "She gone to school every day."
        ],
        answer: 1
    },
    {
        question: "I _____ a student.",
        options: ["am", "is", "are", "be"],
        answer: 0
    },
    {
        question: "What is the opposite of 'expensive'?",
        options: ["Beautiful", "Cheap", "Difficult", "Large"],
        answer: 1
    },
    {
        question: "They _____ football yesterday.",
        options: ["play", "plays", "played", "playing"],
        answer: 2
    },
    {
        question: "Choose the correct word: I have lived here _____ 2020.",
        options: ["for", "since", "during", "from"],
        answer: 1
    },
    {
        question: "If I _____ more time, I would travel around the world.",
        options: ["have", "had", "will have", "having"],
        answer: 1
    },
    {
        question: "She is interested _____ learning languages.",
        options: ["on", "at", "in", "for"],
        answer: 2
    },
    {
        question: "Choose the closest meaning of 'improve'.",
        options: ["Make better", "Make worse", "Forget", "Stop"],
        answer: 0
    },
    {
        question: "By the time we arrived, the movie _____.",
        options: ["starts", "has started", "had started", "starting"],
        answer: 2
    },
    {
        question: "He _____ English for five years.",
        options: ["studies", "has been studying", "is study", "study"],
        answer: 1
    },
    {
        question: "Choose the correct sentence:",
        options: [
            "Despite of the rain, we went out.",
            "Although the rain, we went out.",
            "Despite the rain, we went out.",
            "In spite the rain, we went out."
        ],
        answer: 2
    },
    {
        question: "What does 'reluctant' mean?",
        options: [
            "Very excited",
            "Unwilling or hesitant",
            "Completely certain",
            "Extremely tired"
        ],
        answer: 1
    },
    {
        question: "If she had studied harder, she _____ the exam.",
        options: [
            "would pass",
            "will pass",
            "would have passed",
            "passed"
        ],
        answer: 2
    },
    {
        question: "Choose the correct word: His explanation was clear and _____.",
        options: ["coherent", "confused", "careless", "reluctantly"],
        answer: 0
    },
    {
        question: "Read: 'Although the project was challenging, the team managed to complete it before the deadline.' What does this mean?",
        options: [
            "The team failed to finish the project.",
            "The project was easy.",
            "The team finished the difficult project on time.",
            "The team started the project late."
        ],
        answer: 2
    }
];

function getLevel(score) {
    if (score <= 3) return 'A1';
    if (score <= 6) return 'A2';
    if (score <= 9) return 'B1';
    if (score <= 12) return 'B2';
    if (score <= 14) return 'C1';
    return 'C2';
}

function PlacementTest() {
    const navigate = useNavigate();

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [finished, setFinished] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const question = questions[currentQuestion];
    const selectedAnswer = answers[currentQuestion];

    const handleAnswer = (index) => {
        setAnswers({
            ...answers,
            [currentQuestion]: index
        });
    };

    const handleNext = () => {
        if (selectedAnswer === undefined) return;

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setFinished(true);
        }
    };


    const score = questions.reduce((total, question, index) => {
        return total + (answers[index] === question.answer ? 1 : 0);
    }, 0);


    const handleFinish = async () => {
        if (loading) return;

        setError('');
        setLoading(true);

        try {
            const user = JSON.parse(
                localStorage.getItem('englishmate_user') || 'null'
            );

            if (!user || !user.id) {
                throw new Error('User information is missing. Please log in again.');
            }

            const level = getLevel(score);

            // Envoyer le score et le niveau au backend
            const response = await fetch('/api/placement/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id,
                    score: score,
                    englishLevel: level
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error || 'Failed to save your test result.'
                );
            }

            // Vérifier que le backend confirme la sauvegarde
            if (data.placementTestCompleted !== true) {
                throw new Error('The test result was not confirmed by the server.');
            }

            // Mettre à jour les informations de l'utilisateur
            const updatedUser = {
                ...user,
                englishLevel: data.englishLevel,
                placementTestCompleted: true
            };

            localStorage.setItem(
                'englishmate_user',
                JSON.stringify(updatedUser)
            );

            // Accéder au Dashboard après confirmation
            navigate('/dashboard');

        } catch (err) {
            console.error('Placement test error:', err);
            setError(err.message || 'An error occurred while saving your result.');
        } finally {
            setLoading(false);
        }
    };


    if (finished) {
        return (
            <div className="placement-container">
                <div className="result-card">
                    <span className="result-icon">🎉</span>

                    <h1>Test Completed!</h1>

                    <p>Your score is:</p>

                    <div className="score">
                        {score} / {questions.length}
                    </div>

                    <p>Your estimated English level is:</p>

                    <div className="level">
                        {getLevel(score)}
                    </div>

                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                    <button
                        onClick={handleFinish}
                        disabled={loading}
                    >
                        {loading ? 'Saving your result...' : 'Continue to Dashboard'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="placement-container">
            <div className="test-card">

                <div className="test-header">
                    <span>EnglishMate Placement Test</span>

                    <span>
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${((currentQuestion + 1) / questions.length) * 100}%`
                        }}
                    />
                </div>

                <h1>Discover your English level</h1>

                <p className="test-description">
                    Choose the correct answer for each question.
                </p>

                <h2>
                    Question {currentQuestion + 1}
                </h2>

                <h3>{question.question}</h3>

                <div className="options-list">
                    {question.options.map((option, index) => (
                        <button
                            key={index}
                            className={`option-button ${
                                selectedAnswer === index ? 'selected' : ''
                            }`}
                            onClick={() => handleAnswer(index)}
                        >
                            <span>{String.fromCharCode(65 + index)}</span>
                            {option}
                        </button>
                    ))}
                </div>

                <div className="test-footer">
                    <button
                        className="next-button"
                        onClick={handleNext}
                        disabled={selectedAnswer === undefined}
                    >
                        {currentQuestion === questions.length - 1
                            ? 'Finish Test'
                            : 'Next Question'}
                    </button>
                </div>

            </div>
        </div>
    );
}

export default PlacementTest;