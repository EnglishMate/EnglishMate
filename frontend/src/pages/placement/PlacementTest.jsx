import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PlacementTest.css';
import API_BASE_URL from '../../api';
const SECTIONS = {
    GRAMMAR: { label: 'Grammar', icon: '✎', hint: 'Test your grammar skills' },
    READING: { label: 'Reading', icon: '📖', hint: 'Understand English texts' },
    WRITING: { label: 'Writing', icon: '✍', hint: 'Show your writing skills' }
};

const LOADING_MESSAGES = [
    'Choosing your grammar questions…',
    'Writing a reading passage…',
    'Preparing your writing task…',
    'Almost ready…'
];

async function readApiResponse(response) {
    const responseText = await response.text();

    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error(
            responseText.substring(0, 300) ||
            `Server returned HTTP ${response.status}`
        );
    }
}

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('englishmate_user') || 'null');
    } catch {
        return null;
    }
}

function authHeaders(user) {
    return {
        'Content-Type': 'application/json',
        ...(user.token ? { Authorization: `Bearer ${user.token}` } : {})
    };
}

function buildSteps(sections) {
    return sections.flatMap((section) => {
        if (section.type === 'WRITING') {
            return [{ ...section, sectionType: 'WRITING' }];
        }

        if (section.type === 'GRAMMAR' || section.type === 'READING') {
            return (section.questions || []).map((question) => ({
                ...question,
                sectionType: section.type,
                passage: section.passage
            }));
        }

        return [];
    });
}

// =====================================================
// SMALL UI COMPONENTS
// =====================================================

function LevelPath({ from, fromLabel, to, toLabel }) {
    return (
        <div className="level-transition">
            <div className="level-box">
                <span>{fromLabel}</span>
                <strong>{from}</strong>
            </div>

            <span className="level-arrow" aria-hidden="true">→</span>

            <div className="level-box highlight-level">
                <span>{toLabel}</span>
                <strong>{to}</strong>
            </div>
        </div>
    );
}

function SectionStepper({ steps, currentStep }) {
    const types = [...new Set(steps.map((step) => step.sectionType))];
    const activeIndex = types.indexOf(steps[currentStep].sectionType);

    return (
        <ol className="section-stepper">
            {types.map((type, index) => {
                const state = index < activeIndex
                    ? 'done'
                    : index === activeIndex ? 'active' : '';

                return (
                    <li key={type} className={state}>
                        <span className="step-dot">
                            {state === 'done' ? '✓' : SECTIONS[type].icon}
                        </span>
                        <span className="step-label">{SECTIONS[type].label}</span>
                    </li>
                );
            })}
        </ol>
    );
}

function ScoreRing({ score, max }) {
    const percent = max > 0 ? Math.min(100, (score / max) * 100) : 0;

    return (
        <div className="score-ring" style={{ '--score': `${percent}%` }}>
            <div>
                <strong>{score}</strong>
                <small>/ {max}</small>
            </div>
        </div>
    );
}

function ScoreBar({ label, value, max }) {
    const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

    return (
        <div className="score-row">
            <div>
                <span>{label}</span>
                <strong>{value} / {max}</strong>
            </div>
            <div className="mini-bar">
                <div style={{ width: `${percent}%` }} />
            </div>
        </div>
    );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

function PlacementTest() {
    const navigate = useNavigate();
    const hasRequested = useRef(false);

    const [assessment, setAssessment] = useState(null);
    const [userInfo, setUserInfo] = useState(null);

    const [steps, setSteps] = useState([]);
    const [currentStep, setCurrentStep] = useState(0);

    const [answers, setAnswers] = useState({});
    const [writingAnswer, setWritingAnswer] = useState('');

    const [loading, setLoading] = useState(true);
    const [loadingMessage, setLoadingMessage] = useState(0);
    const [started, setStarted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [submitError, setSubmitError] = useState('');

    const [result, setResult] = useState(null);

    // ---------- 1. Generate assessment ----------

    const generateAssessment = async () => {
        setLoading(true);
        setError('');

        try {
            const user = getStoredUser();

            if (!user || !user.id) {
                throw new Error('User information is missing. Please log in again.');
            }

            const response = await fetch(`${API_BASE_URL}/api/assessment/generate`, {
                method: 'POST',
                headers: authHeaders(user),
                body: JSON.stringify({ userId: user.id })
            });

            const data = await readApiResponse(response);

            if (!response.ok) {
                throw new Error(data.message || 'Unable to generate your assessment.');
            }

            if (!Array.isArray(data.sections)) {
                throw new Error('The generated assessment has an invalid format.');
            }

            if (!data.attemptId) {
                throw new Error('Assessment ID is missing.');
            }

            const currentLevel = data.currentLevel || user.englishLevel || null;
            const targetLevel = data.targetLevel || null;
            const mode = data.mode || (currentLevel ? 'LEVEL_UP' : 'INITIAL');
            const generatedSteps = buildSteps(data.sections);

            if (generatedSteps.length === 0) {
                throw new Error('No questions were generated.');
            }

            setUserInfo({ mode, currentLevel, targetLevel });
            setAssessment(data);
            setSteps(generatedSteps);

        } catch (err) {
            console.error('Assessment generation error:', err);
            setError(err.message || 'An error occurred.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Avoids generating two assessments in React StrictMode.
        if (hasRequested.current) return;
        hasRequested.current = true;
        generateAssessment();
    }, []);

    useEffect(() => {
        if (!loading) return undefined;

        const timer = setInterval(() => {
            setLoadingMessage((i) => Math.min(i + 1, LOADING_MESSAGES.length - 1));
        }, 2500);

        return () => clearInterval(timer);
    }, [loading]);

    // Warn before closing the tab during the test.
    useEffect(() => {
        if (!started || result) return undefined;

        const warn = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [started, result]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentStep, started, result]);

    // ---------- 2. Answers & navigation ----------

    const current = steps[currentStep];
    const isWriting = current?.sectionType === 'WRITING';
    const selectedAnswer = current ? answers[current.id] : undefined;

    const wordCount = writingAnswer.trim()
        ? writingAnswer.trim().split(/\s+/).length
        : 0;

    const canContinue = isWriting
        ? wordCount > 0
        : selectedAnswer !== undefined;

    const handleAnswer = (index) => {
        setAnswers((previous) => ({ ...previous, [current.id]: index }));
    };

    const submitAssessment = async () => {
        if (!assessment?.attemptId) {
            setSubmitError('Assessment information is missing.');
            return;
        }

        const user = getStoredUser();

        if (!user || !user.id) {
            setSubmitError('Please log in again.');
            return;
        }

        setSubmitting(true);
        setSubmitError('');

        try {
            const response = await fetch(`${API_BASE_URL}/api/assessment/submit`, {
                method: 'POST',
                headers: authHeaders(user),
                body: JSON.stringify({
                    userId: user.id,
                    attemptId: assessment.attemptId,
                    answers,
                    writingAnswer
                })
            });

            const data = await readApiResponse(response);

            if (!response.ok) {
                throw new Error(data.message || 'Unable to evaluate your assessment.');
            }

            setResult(data);

            localStorage.setItem('englishmate_user', JSON.stringify({
                ...user,
                englishLevel: data.resultingLevel || user.englishLevel,
                placementTestCompleted: true
            }));

        } catch (err) {
            console.error('Assessment submission error:', err);
            setSubmitError(err.message || 'An error occurred during evaluation.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleNext = () => {
        if (!current || !canContinue || submitting) return;

        if (currentStep < steps.length - 1) {
            setCurrentStep((previous) => previous + 1);
        } else {
            submitAssessment();
        }
    };

    const handlePrevious = () => {
        setCurrentStep((previous) => Math.max(0, previous - 1));
    };

    // Keyboard shortcuts: A-D or 1-4 to answer, Enter to continue.
    useEffect(() => {
        if (!started || result || !current || isWriting) return undefined;

        const onKeyDown = (event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;

            const key = event.key.toLowerCase();
            let index = -1;

            if (/^[a-f]$/.test(key)) index = key.charCodeAt(0) - 97;
            if (/^[1-6]$/.test(key)) index = Number(key) - 1;

            if (index >= 0 && index < (current.options?.length || 0)) {
                handleAnswer(index);
            } else if (key === 'enter' && event.target.tagName !== 'BUTTON') {
                handleNext();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    });

    const isLevelUp = userInfo?.mode === 'LEVEL_UP';

    // ---------- 3. Loading ----------

    if (loading) {
        return (
            <div className="placement-container">
                <div className="test-card loading-card" role="status">
                    <div className="loading-orb">✦</div>
                    <h1>Preparing your English challenge</h1>
                    <p className="test-description">
                        {LOADING_MESSAGES[loadingMessage]}
                    </p>
                    <div className="loading-track"><div /></div>
                </div>
            </div>
        );
    }

    // ---------- 4. Error ----------

    if (error && !assessment) {
        return (
            <div className="placement-container">
                <div className="result-card">
                    <span className="result-icon">⚠️</span>
                    <h1>Something went wrong</h1>
                    <p className="error-message" role="alert">{error}</p>
                    <button className="primary-button" onClick={generateAssessment}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // ---------- 5. Result ----------

    if (result) {
        const passed = isLevelUp ? result.passed === true : true;
        const previousLevel = userInfo?.currentLevel || result.currentLevel || null;
        const newLevel = result.resultingLevel || previousLevel || 'A1';
        const targetLevel = userInfo?.targetLevel || newLevel;

        let tag = 'ASSESSMENT COMPLETED';
        let title = 'Your English level is ready!';
        let message = "We've evaluated your English skills. Welcome to your learning journey!";

        if (isLevelUp && passed) {
            tag = 'LEVEL UNLOCKED';
            title = 'Congratulations! You did it!';
            message = `You passed the ${targetLevel} assessment. Your hard work is paying off!`;
        } else if (isLevelUp) {
            tag = 'KEEP PRACTICING';
            title = "Don't give up! 💜";
            message = `You haven't reached ${targetLevel} yet, and that's completely okay. Your level remains ${newLevel}.`;
        }

        const score = result.score ?? 0;
        const maxScore = result.maxScore ?? 100;
        const mcqScore = result.mcqScore ?? 0;
        const writingScore = result.writingScore ?? 0;
        const mcqCorrect = result.mcqCorrect ?? 0;
        const mcqTotal = result.mcqTotal ?? 0;
        const missingPoints = Math.max(0, 70 - score);

        const focus = writingScore < mcqScore
            ? { icon: '✍', title: 'Focus on writing', text: 'Write a short paragraph every day and check your verb tenses.' }
            : { icon: '✎', title: 'Focus on grammar and reading', text: 'Practice a few questions and read a short English text every day.' };

        return (
            <div className="placement-container">
                <div className="result-card result-page">

                    <section className={`result-hero ${passed ? 'passed' : ''}`}>
                        <div className="hero-text">
                            <span className="result-tag">{tag}</span>
                            <h1>{title}</h1>
                            <p>{message}</p>
                        </div>

                        <span className="result-icon" aria-hidden="true">
                            {isLevelUp ? (passed ? '🎉' : '💪') : '🎓'}
                        </span>
                    </section>

                    <div className="result-grid">
                        <section className="stat-card score-card">
                            <h3>Your final score</h3>
                            <ScoreRing score={score} max={maxScore} />

                            {isLevelUp && (
                                <p className={`score-note ${passed ? 'passed' : ''}`}>
                                    {passed || missingPoints === 0
                                        ? 'Passing score: 70'
                                        : `${missingPoints} points to reach 70`}
                                </p>
                            )}
                        </section>

                        <section className="stat-card level-card">
                            <h3>{isLevelUp ? 'Your level path' : 'Your estimated level'}</h3>

                            {isLevelUp ? (
                                <LevelPath
                                    from={previousLevel}
                                    fromLabel={passed ? 'Previous level' : 'Current level'}
                                    to={passed ? newLevel : targetLevel}
                                    toLabel={passed ? 'New level' : 'Next goal'}
                                />
                            ) : (
                                <div className="initial-level">
                                    <strong>{newLevel}</strong>
                                </div>
                            )}
                        </section>

                        <section className="stat-card skills-card">
                            <h3>Your skills</h3>
                            <ScoreBar label="✎ Grammar and Reading" value={mcqScore} max={50} />
                            <ScoreBar label="✍ Writing" value={writingScore} max={50} />

                            <div className="answer-tiles">
                                <div className="answer-tile good">
                                    <strong>{mcqCorrect}</strong>
                                    <span>Correct answers</span>
                                </div>
                                <div className="answer-tile">
                                    <strong>{Math.max(0, mcqTotal - mcqCorrect)}</strong>
                                    <span>To review</span>
                                </div>
                            </div>
                        </section>

                        {result.writingFeedback && (
                            <section className="stat-card feedback-card">
                                <h3>💬 Writing feedback</h3>
                                <p>{result.writingFeedback}</p>
                            </section>
                        )}

                        <section className="stat-card tip-card">
                            <span className="tip-icon" aria-hidden="true">{focus.icon}</span>
                            <h3>{focus.title}</h3>
                            <p>{focus.text}</p>
                        </section>
                    </div>

                    <div className="result-actions">
                        <p>Every mistake is a step toward your next level.</p>
                        <button className="primary-button" onClick={() => navigate('/dashboard')}>
                            Go to Dashboard <span>→</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!current || !userInfo) return null;

    // ---------- 6. Introduction ----------

    if (!started) {
        return (
            <div className="placement-container">
                <div className="intro-card">
                    <div className="intro-decoration" aria-hidden="true">✦</div>

                    <span className="intro-tag">
                        <span className="tag-dot"></span>
                        {isLevelUp ? 'LEVEL UP CHALLENGE' : 'YOUR ENGLISH JOURNEY STARTS HERE'}
                    </span>

                    <h1>
                        {isLevelUp ? 'Ready for your' : 'Welcome to your'}
                        <span>{isLevelUp ? 'next level?' : 'English assessment!'}</span>
                    </h1>

                    <p className="intro-description">
                        {isLevelUp
                            ? "You've already made progress. Now show that you're ready for the next step."
                            : "Let's discover your English level and build a learning experience that fits you."}
                    </p>

                    {isLevelUp && (
                        <LevelPath
                            from={userInfo.currentLevel}
                            fromLabel="Current level"
                            to={userInfo.targetLevel}
                            toLabel="Target level"
                        />
                    )}

                    <div className="assessment-features">
                        {Object.entries(SECTIONS).map(([type, section]) => (
                            <div className="feature-item" key={type}>
                                <span className="feature-icon">{section.icon}</span>
                                <div>
                                    <strong>{section.label}</strong>
                                    <small>{section.hint}</small>
                                </div>
                            </div>
                        ))}
                    </div>

                    {isLevelUp && (
                        <div className="passing-info">
                            ✓ You need at least <strong>70/100</strong> to unlock {userInfo.targetLevel}.
                        </div>
                    )}

                    <button className="primary-button start-button" onClick={() => setStarted(true)}>
                        Start My Challenge <span>→</span>
                    </button>

                    <p className="intro-footer">
                        {steps.length} steps · Take your time · Powered by EnglishMate AI
                    </p>
                </div>
            </div>
        );
    }

    // ---------- 7. Test ----------

    const answeredCount = steps.filter((step) => (
        step.sectionType === 'WRITING'
            ? wordCount > 0
            : answers[step.id] !== undefined
    )).length;

    const progress = (answeredCount / steps.length) * 100;
    const isReading = current.sectionType === 'READING' && current.passage;
    const isLastStep = currentStep === steps.length - 1;

    const minWords = current.minimumWords || 80;
    const maxWords = current.maximumWords || 120;
    const wordState = wordCount > maxWords
        ? 'over'
        : wordCount >= minWords ? 'good' : 'under';

    const wordHint = {
        under: `${minWords - wordCount} more words to reach the minimum`,
        good: 'Great length!',
        over: `${wordCount - maxWords} words over the limit`
    }[wordState];

    return (
        <div className="placement-container">
            <div className={`test-card ${isReading ? 'wide-card' : ''}`}>

                <header className="test-header">
                    <div>
                        <span className="test-brand">EnglishMate</span>
                        <small>
                            {isLevelUp
                                ? `${userInfo.currentLevel} → ${userInfo.targetLevel} Challenge`
                                : 'English Placement Test'}
                        </small>
                    </div>

                    <span className="question-counter">
                        Step {currentStep + 1} of {steps.length}
                    </span>
                </header>

                <div
                    className="progress-bar"
                    role="progressbar"
                    aria-label="Questions answered"
                    aria-valuenow={Math.round(progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>

                <SectionStepper steps={steps} currentStep={currentStep} />

                <main key={currentStep} className={`step-content ${isReading ? 'reading-layout' : ''}`}>
                    {isReading && (
                        <article className="reading-passage">
                            <h2>Read the passage</h2>
                            <p>{current.passage}</p>
                        </article>
                    )}

                    {isWriting ? (
                        <section className="writing-section">
                            <h2>{current.instruction}</h2>
                            <p className="test-description">
                                Write between {minWords} and {maxWords} words.
                            </p>

                            <textarea
                                className="writing-textarea"
                                aria-label="Your answer"
                                lang="en"
                                value={writingAnswer}
                                onChange={(e) => setWritingAnswer(e.target.value)}
                                placeholder="Start writing your answer here..."
                                disabled={submitting}
                            />

                            <div className={`word-meter ${wordState}`}>
                                <div className="mini-bar">
                                    <div style={{ width: `${Math.min(100, (wordCount / minWords) * 100)}%` }} />
                                </div>
                                <div>
                                    <span>{wordHint}</span>
                                    <strong>{wordCount} words</strong>
                                </div>
                            </div>
                        </section>
                    ) : (
                        <section className="question-section">
                            <h2 id="question-title">{current.question}</h2>

                            <div className="options-list" role="radiogroup" aria-labelledby="question-title">
                                {current.options?.map((option, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        role="radio"
                                        aria-checked={selectedAnswer === index}
                                        className={`option-button ${selectedAnswer === index ? 'selected' : ''}`}
                                        onClick={() => handleAnswer(index)}
                                    >
                                        <span className="option-letter">
                                            {String.fromCharCode(65 + index)}
                                        </span>
                                        <span className="option-text">{option}</span>
                                        <span className="option-check" aria-hidden="true">✓</span>
                                    </button>
                                ))}
                            </div>

                            <p className="keyboard-hint">
                                Tip: press A–D to answer, then Enter to continue.
                            </p>
                        </section>
                    )}
                </main>

                {submitError && (
                    <p className="error-message" role="alert">{submitError}</p>
                )}

                {submitting && (
                    <div className="evaluating-message" role="status">
                        <div className="small-spinner"></div>
                        <p>We're reviewing your answers. Your results will be ready shortly!</p>                    </div>
                )}

                <footer className="test-footer">
                    {currentStep > 0 && (
                        <button
                            type="button"
                            className="previous-button"
                            onClick={handlePrevious}
                            disabled={submitting}
                        >
                            ← Previous
                        </button>
                    )}

                    <button
                        type="button"
                        className="next-button"
                        onClick={handleNext}
                        disabled={submitting || !canContinue}
                    >
                        {submitting
                            ? 'Evaluating...'
                            : isLastStep ? 'Submit Assessment' : 'Next →'}
                    </button>
                </footer>
            </div>
        </div>
    );
}

export default PlacementTest;