
import { useState } from 'react';
import AuthLayout from '../../components/auth/AuthLayout';
import { Link } from 'react-router-dom';

function ForgotPassword() {
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
    };

    return (
        <AuthLayout
            title="Forgot your password?"
            subtitle="Enter your email address to start the password recovery process."
        >
            {submitted ? (
                <div className="success-message">
                    <div className="success-icon">✓</div>
                    <h3>Request received</h3>
                    <p>
                        Your email has been submitted. Password recovery
                        will be available once the backend is connected.
                    </p>
                    <Link to="/login" className="auth-submit back-login">
                        Back to login
                    </Link>
                </div>
            ) : (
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

                    <button type="submit" className="auth-submit">
                        Continue
                        <span>→</span>
                    </button>

                    <Link to="/login" className="back-link">
                        ← Back to login
                    </Link>
                </form>
            )}
        </AuthLayout>
    );
}

export default ForgotPassword;
