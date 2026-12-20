
import { Link } from 'react-router-dom';
import '../../pages/auth/Auth.css';

function AuthLayout({ title, subtitle, children, footerText, footerLinkText, footerLink }) {
    return (
        <div className="auth-page">
            <div className="auth-left">
                <Link to="/" className="auth-logo">
                    <img src="/logo.png" alt="EnglishMate Logo" />
                    <span>EnglishMate</span>
                </Link>

                <div className="auth-intro">
                    <span className="auth-eyebrow">YOUR PERSONAL AI ENGLISH PARTNER</span>
                    <h1>Speak English with confidence.</h1>
                    <p>
                        Practice, learn and improve your English every day
                        with your personal learning companion.
                    </p>

                    <div className="auth-quote">
                        <div className="quote-icon">“</div>
                        <p>
                            Every conversation is a new opportunity
                            to become more confident.
                        </p>
                        <span>Your English journey starts here.</span>
                    </div>
                </div>

                <div className="auth-left-footer">
                    Learn English. Build confidence. Grow every day.
                </div>
            </div>

            <div className="auth-right">
                <div className="auth-form-container">
                    <div className="auth-mobile-logo">
                        <Link to="/" className="auth-logo">
                            <img src="/logo.png" alt="EnglishMate Logo" />
                            <span>EnglishMate</span>
                        </Link>
                    </div>

                    <div className="auth-heading">
                        <h2>{title}</h2>
                        <p>{subtitle}</p>
                    </div>

                    {children}

                    {footerText && (
                        <p className="auth-footer-text">
                            {footerText}{' '}
                            <Link to={footerLink}>{footerLinkText}</Link>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AuthLayout;
