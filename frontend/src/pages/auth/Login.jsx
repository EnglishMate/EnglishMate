
import API_BASE_URL from '../../api';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

import AuthLayout from '../../components/auth/AuthLayout';
import PasswordInput from '../../components/auth/PasswordInput';

function Login() {
    const navigate = useNavigate();

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Connexion classique
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const formData = new FormData(e.currentTarget);

        const loginData = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            setLoading(true);

            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            localStorage.setItem(
                'englishmate_user',
                JSON.stringify(data)
            );

            navigate('/dashboard');

        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'Unable to connect to the server.');

        } finally {
            setLoading(false);
        }
    };

    // Connexion avec Google
    const handleGoogleSuccess = async (credentialResponse) => {
        setError('');

        try {
            if (!credentialResponse.credential) {
                throw new Error('Google authentication failed.');
            }

            setLoading(true);

            const googleLoginData = {
                idToken: credentialResponse.credential
            };

            console.log('GOOGLE LOGIN:', googleLoginData);

            const response = await fetch(`${API_BASE_URL}/api/auth/google/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(googleLoginData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Google login failed.'
                );
            }

            if (!data.id) {
                throw new Error(
                    'User information was not returned by the server.'
                );
            }

            localStorage.setItem(
                'englishmate_user',
                JSON.stringify(data)
            );

            navigate('/dashboard');

        } catch (err) {
            console.error('Google login error:', err);

            setError(
                err.message || 'Unable to connect to the server.'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back!"
            subtitle="Log in to continue your English learning journey."
            footerText="Don't have an account?"
            footerLinkText="Sign up"
            footerLink="/signup"
        >
            <form className="auth-form" onSubmit={handleSubmit}>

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
                    <label htmlFor="password">Password</label>
                    <PasswordInput
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                    />
                </div>

                <div className="form-options">
                    <label className="remember-option">
                        <input type="checkbox" name="remember" />
                        <span>Remember me</span>
                    </label>

                    <Link
                        to="/forgot-password"
                        className="auth-link"
                    >
                        Forgot password?
                    </Link>
                </div>

                {error && (
                    <p className="auth-error">{error}</p>
                )}

                <button
                    type="submit"
                    className="auth-submit"
                    disabled={loading}
                >
                    {loading ? 'Logging in...' : 'Log in'}
                    {!loading && <span>→</span>}
                </button>

            </form>

            <div className="auth-divider">
                <span>OR</span>
            </div>

            <div className="google-login-container">
                <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={() => {
                        setError('Google authentication failed.');
                    }}
                    text="continue_with"
                    shape="pill"
                    theme="outline"
                    size="large"
                    width="280"
                />
            </div>

        </AuthLayout>
    );
}

export default Login;
