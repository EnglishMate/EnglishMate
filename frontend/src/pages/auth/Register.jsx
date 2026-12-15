import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';

function Register() {
    const location = useLocation();
    const navigate = useNavigate();

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Récupérer les réponses du questionnaire SignupFlow
    const answers = location.state?.learningProfile || {};

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');

        const form = e.currentTarget;
        const formData = new FormData(form);

        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        const registerData = {
            fullName: formData.get('fullName'),
            email: formData.get('email'),
            password: password,

            learningProfile: {
                learningGoal: answers[0] || '',
                learningReason: answers[1] || '',
                learningStyle: answers[2] || '',
                ageRange: answers[3] || '',
                nativeLanguage: answers[4] || '',
                practiceTime: answers[5] || ''
            }
        };

        try {
            setLoading(true);

            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(registerData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            // Vérifier que le backend a retourné l'identifiant
            if (!data.id) {
                throw new Error('User information was not returned by the server.');
            }

            // Enregistrer l'utilisateur
            localStorage.setItem(
                'englishmate_user',
                JSON.stringify(data)
            );

            // Rediriger vers le test de niveau
            navigate('/placement-test');

        } catch (err) {
            console.error('Registration error:', err);

            setError(
                err.message || 'Unable to connect to the server.'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Join EnglishMate and start speaking English with confidence."
            footerText="Already have an account?"
            footerLinkText="Log in"
            footerLink="/login"
        >
            <form className="auth-form" onSubmit={handleSubmit}>

                <div className="form-group">
                    <label htmlFor="fullName">Full name</label>
                    <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        placeholder="Your full name"
                        autoComplete="name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">Email address</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="example@email.com"
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="registerPassword">Password</label>
                    <PasswordInput
                        id="registerPassword"
                        name="password"
                        placeholder="Create a password"
                        autoComplete="new-password"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm password</label>
                    <PasswordInput
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                    />
                </div>

                <label className="terms-option">
                    <input type="checkbox" name="terms" required />
                    <span>
                        I agree to the <Link to="/terms">Terms of Service</Link> and
                        <Link to="/privacy"> Privacy Policy</Link>.
                    </span>
                </label>

                {error && (
                    <p className="auth-error">{error}</p>
                )}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? 'Creating account...' : 'Create account'}
                    {!loading && <span>→</span>}
                </button>

            </form>
        </AuthLayout>
    );
}

export default Register;