
import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import API_BASE_URL from '../../api';
import './SignupFlow.css';

const languages = [
    { name: 'Arabic', native: 'العربية', flag: '🇲🇦' },
    { name: 'English', native: 'English', flag: '🇬🇧' },
    { name: 'French', native: 'Français', flag: '🇫🇷' },
    { name: 'Spanish', native: 'Español', flag: '🇪🇸' },
    { name: 'German', native: 'Deutsch', flag: '🇩🇪' },
    { name: 'Portuguese', native: 'Português', flag: '🇵🇹' },
    { name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
    { name: 'Chinese', native: '中文', flag: '🇨🇳' },
    { name: 'Japanese', native: '日本語', flag: '🇯🇵' },
    { name: 'Korean', native: '한국어', flag: '🇰🇷' },
    { name: 'Russian', native: 'Русский', flag: '🇷🇺' },
    { name: 'Turkish', native: 'Türkçe', flag: '🇹🇷' },
    { name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
    { name: 'Dutch', native: 'Nederlands', flag: '🇳🇱' },
    { name: 'Swedish', native: 'Svenska', flag: '🇸🇪' },
    { name: 'Polish', native: 'Polski', flag: '🇵🇱' },
    { name: 'Greek', native: 'Ελληνικά', flag: '🇬🇷' },
    { name: 'Hebrew', native: 'עברית', flag: '🇮🇱' },
    { name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩' },
    { name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳' },
    { name: 'Thai', native: 'ไทย', flag: '🇹🇭' },
    { name: 'Bengali', native: 'বাংলা', flag: '🇧🇩' },
    { name: 'Urdu', native: 'اردو', flag: '🇵🇰' },
    { name: 'Swahili', native: 'Kiswahili', flag: '🇰🇪' },
    { name: 'Persian', native: 'فارسی', flag: '🇮🇷' },
    { name: 'Romanian', native: 'Română', flag: '🇷🇴' },
    { name: 'Ukrainian', native: 'Українська', flag: '🇺🇦' },
    { name: 'Danish', native: 'Dansk', flag: '🇩🇰' },
    { name: 'Norwegian', native: 'Norsk', flag: '🇳🇴' },
    { name: 'Finnish', native: 'Suomi', flag: '🇫🇮' },
    { name: 'Czech', native: 'Čeština', flag: '🇨🇿' },
    { name: 'Hungarian', native: 'Magyar', flag: '🇭🇺' },
    { name: 'Malay', native: 'Bahasa Melayu', flag: '🇲🇾' },
    { name: 'Filipino', native: 'Filipino', flag: '🇵🇭' },
    { name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
    { name: 'Amharic', native: 'አማርኛ', flag: '🇪🇹' },
    { name: 'Albanian', native: 'Shqip', flag: '🇦🇱' },
    { name: 'Armenian', native: 'Հայերեն', flag: '🇦🇲' },
    { name: 'Azerbaijani', native: 'Azərbaycan dili', flag: '🇦🇿' },
    { name: 'Basque', native: 'Euskara', flag: '🌍' },
    { name: 'Bulgarian', native: 'Български', flag: '🇧🇬' },
    { name: 'Catalan', native: 'Català', flag: '🌍' },
    { name: 'Croatian', native: 'Hrvatski', flag: '🇭🇷' },
    { name: 'Estonian', native: 'Eesti', flag: '🇪🇪' },
    { name: 'Georgian', native: 'ქართული', flag: '🇬🇪' },
    { name: 'Icelandic', native: 'Íslenska', flag: '🇮🇸' },
    { name: 'Irish', native: 'Gaeilge', flag: '🇮🇪' },
    { name: 'Kazakh', native: 'Қазақ тілі', flag: '🇰🇿' },
    { name: 'Khmer', native: 'ខ្មែរ', flag: '🇰🇭' },
    { name: 'Kurdish', native: 'Kurdî', flag: '🌍' },
    { name: 'Latvian', native: 'Latviešu', flag: '🇱🇻' },
    { name: 'Lithuanian', native: 'Lietuvių', flag: '🇱🇹' },
    { name: 'Macedonian', native: 'Македонски', flag: '🇲🇰' },
    { name: 'Mongolian', native: 'Монгол', flag: '🇲🇳' },
    { name: 'Nepali', native: 'नेपाली', flag: '🇳🇵' },
    { name: 'Pashto', native: 'پښتو', flag: '🇦🇫' },
    { name: 'Serbian', native: 'Српски', flag: '🇷🇸' },
    { name: 'Slovak', native: 'Slovenčina', flag: '🇸🇰' },
    { name: 'Slovenian', native: 'Slovenščina', flag: '🇸🇮' },
    { name: 'Somali', native: 'Soomaali', flag: '🇸🇴' },
    { name: 'Tagalog', native: 'Tagalog', flag: '🇵🇭' },
    { name: 'Uzbek', native: 'Oʻzbekcha', flag: '🇺🇿' },
    { name: 'Welsh', native: 'Cymraeg', flag: '🏴' },
    { name: 'Yoruba', native: 'Yorùbá', flag: '🌍' },
    { name: 'Zulu', native: 'isiZulu', flag: '🇿🇦' }
];

const questions = [
    {
        title: 'What are you looking to achieve?',
        subtitle: 'Choose your main English learning goal.',
        options: [
            { label: 'I want to learn basics', icon: '📚' },
            { label: 'I want to improve speaking', icon: '🗣️' },
            { label: 'I want to become fluent', icon: '🌟' },
            { label: "I'm not sure yet", icon: '🤔' }
        ]
    },
    {
        title: 'What is your primary reason for learning English?',
        subtitle: 'Tell us what motivates you.',
        options: [
            { label: 'Academy and Research', icon: '📖' },
            { label: 'University and Education', icon: '🎓' },
            { label: 'Travel and Tourism', icon: '✈️' },
            { label: 'Job and Career', icon: '💼' },
            { label: 'Immigration and Living Abroad', icon: '🌍' },
            { label: 'Better Communication with Friends', icon: '💬' },
            { label: 'Other', icon: '✨' }
        ]
    },
    {
        title: "What's your learning style?",
        subtitle: 'How do you prefer to learn?',
        options: [
            { label: 'I like speaking', icon: '🗣️' },
            { label: 'I learn better through reading', icon: '📘' },
            { label: "I don't have a specific style", icon: '🤷' }
        ]
    },
    {
        title: 'How old are you?',
        subtitle: 'This helps us adapt your learning experience.',
        options: [
            { label: '18–24', icon: '😊' },
            { label: '25–34', icon: '🌟' },
            { label: '35–44', icon: '🤓' },
            { label: '45–54', icon: '🙂' },
            { label: '55+', icon: '✨' }
        ]
    },
    {
        title: 'What is your native language?',
        subtitle: 'Choose your first language. You can search for it.',
        type: 'language'
    },
    {
        title: 'How often do you want to practice?',
        subtitle: 'We will remind you when it’s time to practice.',
        options: [
            { label: '5 minutes a day', icon: '🌱' },
            { label: '15 minutes a day', icon: '😊' },
            { label: '30 minutes a day', icon: '🚀' },
            { label: '60 minutes a day', icon: '🔥' }
        ]
    }
];

const chartStep = {
    title: 'Reach your learning goals faster!',
    subtitle: 'EnglishMate’s AI teaching style is more effective than traditional methods.',
    type: 'chart'
};

const steps = [...questions, chartStep];

/* ---------- Graphique de motivation ---------- */
function ProgressChart() {
    const green = '#16a34a';

    return (
        <div className="chart-wrap">
            <svg
                className="progress-chart"
                viewBox="0 0 520 310"
                role="img"
                aria-label="Chart comparing EnglishMate progress with other methods over 6 weeks"
            >
                <line className="chart-grid" x1="70" y1="60" x2="70" y2="262" />
                <line className="chart-grid" x1="190" y1="110" x2="190" y2="262" />
                <line className="chart-grid" x1="310" y1="110" x2="310" y2="262" />
                <line className="chart-grid" x1="450" y1="70" x2="450" y2="262" stroke="#8686AC" />

                <path
                    className="chart-curve other"
                    pathLength="1"
                    d="M30 242 C160 240 240 228 300 204 C360 180 400 170 450 168"
                />

                <path
                    className="chart-curve brand"
                    pathLength="1"
                    d="M30 242 C150 238 200 222 260 162 C320 102 380 80 450 72"
                />

                <circle cx="70" cy="240" r="17" fill={green} opacity="0.3" />
                <circle cx="70" cy="240" r="9" fill="#fff" />

                <rect x="12" y="180" width="116" height="38" rx="19" fill={green} />
                <text className="chart-pill-text" x="70" y="200">Your level</text>

                <g className="chart-point-end">
                    <circle cx="450" cy="168" r="20" fill="#d9d8d9" />
                    <circle cx="450" cy="168" r="10" fill="#fff" />
                    <rect x="372" y="104" width="156" height="38" rx="19" fill="#aeacae" />
                    <text className="chart-pill-text" x="450" y="124">Other methods</text>
                </g>

                <g className="chart-point-end">
                    <circle cx="450" cy="72" r="20" fill="#8686AC" opacity="0.6" />
                    <circle cx="450" cy="72" r="10" fill="#fff" />
                    <rect x="382" y="10" width="136" height="38" rx="19" fill="#505081" />
                    <text className="chart-pill-text" x="450" y="30">EnglishMate</text>
                </g>

                <text className="chart-axis-text" x="70" y="292" fill={green}>Now</text>
                <text className="chart-axis-text" x="450" y="292" fill="#505081">Week 6</text>
            </svg>
        </div>
    );
}

function SignupFlow() {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [languageSearch, setLanguageSearch] = useState('');

    const [googleError, setGoogleError] = useState('');
    const [googleLoading, setGoogleLoading] = useState(false);

    const navigate = useNavigate();

    const googleWrapRef = useRef(null);
    const [googleWidth, setGoogleWidth] = useState(320);

    const isResult = step === steps.length;
    const currentStep = steps[step];
    const isChart = currentStep?.type === 'chart';
    const selectedAnswer = answers[step];

    const progress = isResult ? 100 : ((step + 1) / steps.length) * 100;

    const filteredLanguages = languages.filter((language) =>
        `${language.name} ${language.native}`
            .toLowerCase()
            .includes(languageSearch.toLowerCase().trim())
    );

    const selectAnswer = (answer) => {
        setAnswers((previous) => ({
            ...previous,
            [step]: answer
        }));
    };

    const nextStep = () => {
        if (!isChart && !selectedAnswer) return;

        setStep((previous) => previous + 1);
        setLanguageSearch('');
    };

    const previousStep = () => {
        if (step > 0) {
            setStep((previous) => previous - 1);
            setLanguageSearch('');
        }
    };

    // Inscription classique avec email
    const continueWithEmail = () => {
        navigate('/register', {
            state: { learningProfile: answers }
        });
    };

    // Inscription / connexion avec Google

    const handleGoogleSuccess = async (credentialResponse) => {
        setGoogleError('');

        if (!credentialResponse.credential) {
            setGoogleError('Google authentication failed.');
            return;
        }

        try {
            setGoogleLoading(true);

            const googleData = {
                idToken: credentialResponse.credential,
                learningProfile: {
                    learningGoal: answers[0] || '',
                    learningReason: answers[1] || '',
                    learningStyle: answers[2] || '',
                    ageRange: answers[3] || '',
                    nativeLanguage: answers[4] || '',
                    practiceTime: answers[5] || ''
                }
            };

            const response = await fetch(`${API_BASE_URL}/api/auth/google/register`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(googleData)
            });

            const responseText = await response.text();

            let data;

            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch {
                throw new Error('Invalid server response. Please try again.');
            }

            if (!response.ok) {
                throw new Error(
                    data.message || 'Google registration failed.'
                );
            }

            localStorage.setItem(
                'englishmate_user',
                JSON.stringify(data)
            );

            navigate('/placement-test');

        } catch (error) {
            console.error('Google registration error:', error);

            setGoogleError(
                error.message || 'Unable to connect to the server.'
            );

        } finally {
            setGoogleLoading(false);
        }
    };


    const handleGoogleError = () => {
        setGoogleError(
            'Google authentication failed. Please try again.'
        );
    };

    useEffect(() => {
        if (isResult && googleWrapRef.current) {
            const w = googleWrapRef.current.offsetWidth;
            setGoogleWidth(Math.min(400, Math.max(200, w)));
        }
    }, [isResult]);

    return (
        <div className="signup-flow">

            <Link to="/" className="flow-logo">
                <img src="/logo.png" alt="" />
                <span>EnglishMate</span>
            </Link>

            <main className="flow-card">

                {/* Barre de progression */}
                <div
                    className="progress-track"
                    role="progressbar"
                    aria-valuenow={Math.round(progress)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {!isResult ? (
                    <>
                        <div className="flow-title-row">
                            <button
                                type="button"
                                className={`back-arrow ${step === 0 ? 'hidden' : ''}`}
                                onClick={previousStep}
                                aria-label="Go back"
                            >
                                ←
                            </button>

                            <h1>{currentStep.title}</h1>
                        </div>

                        <p className="flow-subtitle">
                            {currentStep.subtitle}
                        </p>

                        {isChart ? (
                            <ProgressChart />
                        ) : currentStep.type === 'language' ? (
                            <div className="language-selector">
                                <div className="language-search">
                                    <span className="search-icon">⌕</span>

                                    <input
                                        type="text"
                                        placeholder="Search your language..."
                                        value={languageSearch}
                                        onChange={(e) =>
                                            setLanguageSearch(e.target.value)
                                        }
                                    />

                                    {languageSearch && (
                                        <button
                                            type="button"
                                            onClick={() => setLanguageSearch('')}
                                            aria-label="Clear search"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>

                                <div className="language-list">
                                    {filteredLanguages.length > 0 ? (
                                        filteredLanguages.map((language) => (
                                            <button
                                                key={language.name}
                                                type="button"
                                                className={`language-option ${
                                                    selectedAnswer === language.name
                                                        ? 'selected'
                                                        : ''
                                                }`}
                                                onClick={() =>
                                                    selectAnswer(language.name)
                                                }
                                            >
                                                <span className="language-flag">
                                                    {language.flag}
                                                </span>

                                                <span className="language-names">
                                                    <strong>{language.name}</strong>
                                                    <small>{language.native}</small>
                                                </span>

                                                <span className="language-check">
                                                    {selectedAnswer === language.name
                                                        ? '✓'
                                                        : ''}
                                                </span>
                                            </button>
                                        ))
                                    ) : (
                                        <p className="no-language">
                                            No language found. Try another search.
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="answer-list">
                                {currentStep.options.map((option) => (
                                    <button
                                        key={option.label}
                                        type="button"
                                        className={`answer-card ${
                                            selectedAnswer === option.label
                                                ? 'selected'
                                                : ''
                                        }`}
                                        onClick={() =>
                                            selectAnswer(option.label)
                                        }
                                    >
                                        <span className="answer-icon">
                                            {option.icon}
                                        </span>

                                        <span>{option.label}</span>

                                        <span className="answer-check">
                                            {selectedAnswer === option.label
                                                ? '✓'
                                                : ''}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}

                        <button
                            type="button"
                            className="continue-button"
                            onClick={nextStep}
                            disabled={!isChart && !selectedAnswer}
                        >
                            Continue
                        </button>
                    </>
                ) : (
                    <div className="plan-result">

                        <div className="flow-title-row">
                            <button
                                type="button"
                                className="back-arrow"
                                onClick={previousStep}
                                aria-label="Go back"
                            >
                                ←
                            </button>
                        </div>

                        <div className="result-icon">🎉</div>

                        <h1>Your English journey starts here!</h1>

                        <p>
                            Based on your answers, we're ready to personalize
                            your EnglishMate learning experience.
                        </p>

                        <div className="plan-stats">
                            <div>
                                <strong>2500+</strong>
                                <span>New words</span>
                            </div>

                            <div>
                                <strong>10+</strong>
                                <span>AI learning modes</span>
                            </div>

                            <div>
                                <strong>Daily</strong>
                                <span>Practice goals</span>
                            </div>
                        </div>

                        <div className="profile-summary">
                            <h3>Your learning profile</h3>

                            {questions.map((question, index) => (
                                <div className="summary-row" key={question.title}>
                                    <span>{question.title}</span>
                                    <strong>{answers[index]}</strong>
                                </div>
                            ))}
                        </div>

                        <div className="auth-actions">

                            <button
                                type="button"
                                className="continue-button"
                                onClick={continueWithEmail}
                            >
                                Create my account
                            </button>

                            {googleError && (
                                <p className="auth-error">
                                    {googleError}
                                </p>
                            )}

                            {googleLoading && (
                                <p>Connecting to Google...</p>
                            )}

                            <div
                                className="google-wrap"
                                ref={googleWrapRef}
                            >
                                {/* Bouton personnalisé */}
                                <div
                                    className="google-button"
                                    aria-hidden="true"
                                >
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 48 48"
                                    >
                                        <path
                                            fill="#EA4335"
                                            d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
                                        />
                                        <path
                                            fill="#4285F4"
                                            d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"
                                        />
                                        <path
                                            fill="#FBBC05"
                                            d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"
                                        />
                                        <path
                                            fill="#34A853"
                                            d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
                                        />
                                    </svg>

                                    <span>Continue with Google</span>
                                </div>

                                {/* Véritable bouton Google */}
                                <div className="google-overlay">
                                    <div className="google-overlay-inner">
                                        <GoogleLogin
                                            onSuccess={handleGoogleSuccess}
                                            onError={handleGoogleError}
                                            theme="outline"
                                            size="large"
                                            text="continue_with"
                                            shape="rectangular"
                                            width={googleWidth}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p className="login-note">
                            Already have an account?{' '}
                            <Link to="/login">Log in</Link>
                        </p>
                    </div>
                )}

            </main>
        </div>
    );
}

export default SignupFlow;
