import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/Landing.css";

const NAV_LINKS = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#about", label: "About us" },
];

const FEATURES = [
    {
        icon: "💬",
        title: "AI Conversations",
        text: "Practice English naturally with your AI partner, the way you like.",
        tags: ["Chat", "Call", "Screen Share"],
    },
    {
        icon: "📝",
        title: "English Tests",
        text: "Test your knowledge and discover your English level.",
        tags: ["Placement test", "Your level"],
    },
    {
        icon: "📈",
        title: "Track Your Progress",
        text: "Follow your learning journey and celebrate your improvements.",
        tags: ["Daily practice", "Your goals"],
    },
];

const STEPS = [
    { icon: "👤", title: "Create your account", text: "Tell us about your goals and current English level." },
    { icon: "🎙️", title: "Start practicing", text: "Chat with AI, take tests and learn every day." },
    { icon: "🏆", title: "Track your progress", text: "Measure your improvement and reach your goals." },
];

const MESSAGES = [
    { from: "ai", text: "Hello! How was your day today?" },
    { from: "user", text: "It was very good, thank you!" },
    { from: "ai", text: "Great! Let's practice English together." },
    { from: "user", text: "Yes, I'm ready!" },
];

function HeroChat() {
    // Nombre de messages déjà affichés
    const [count, setCount] = useState(() =>
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? MESSAGES.length : 0
    );

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const finished = count === MESSAGES.length;
        const timer = setTimeout(
            () => setCount(finished ? 0 : count + 1),
            finished ? 3500 : 1400
        );
        return () => clearTimeout(timer);
    }, [count]);

    return (
        <div className="lp-chat" aria-hidden="true">
            <div className="lp-chat-header">
                <div className="lp-avatar">AI</div>
                <div>
                    <h3>Your English Partner</h3>
                    <span>{MESSAGES[count]?.from === "ai" ? "Typing..." : "Ready to practice"}</span>
                </div>
            </div>

            {MESSAGES.map(({ from, text }, index) => {
                let state = "is-visible";
                if (index === count) state = "is-typing";
                if (index > count) state = "is-hidden";

                return (
                    <p key={text} className={`lp-msg lp-msg-${from} ${state}`}>
                        {text}
                    </p>
                );
            })}

            <div className="lp-chat-input">
                Write your message...
                <span>➤</span>
            </div>
        </div>
    );
}

function Logo() {
    return (
        <Link to="/" className="lp-logo">
            <img src="/logo.png" alt="" />
            <span>EnglishMate</span>
        </Link>
    );
}

function SectionHeading({ label, title, text }) {
    return (
        <div className="lp-heading">
            <span className="lp-label">{label}</span>
            <h2>{title}</h2>
            {text && <p>{text}</p>}
        </div>
    );
}

function Navbar() {
    return (
        <header className="lp-navbar">
            <Logo />

            <nav className="lp-links">
                {NAV_LINKS.map(({ href, label }) => (
                    <a key={href} href={href}>{label}</a>
                ))}
            </nav>

            <div className="lp-actions">
                <Link to="/login" className="lp-login">Log in</Link>
                <Link to="/signup" className="lp-btn lp-btn-primary">Sign up</Link>
            </div>
        </header>
    );
}

function Hero() {
    return (
        <section className="lp-hero">
            <div className="lp-hero-content">
                <span className="lp-label lp-pill">YOUR PERSONAL AI ENGLISH PARTNER</span>
                <h1>
                    Speak English
                    <br />
                    with <span>confidence.</span>
                </h1>
                <p>
                    Improve your English through personalized AI conversations,
                    interactive tests and daily practice. Your journey to fluency
                    starts here.
                </p>
                <div className="lp-hero-buttons">
                    <Link to="/signup" className="lp-btn lp-btn-light">Get Started →</Link>
                    <a href="#features" className="lp-btn lp-btn-ghost">Explore Features</a>
                </div>
                <small>Start learning at your own pace.</small>
            </div>

            <div className="lp-visual">
                <HeroChat />
                <span className="lp-float lp-float-top" aria-hidden="true">🎙️ Call mode</span>
                <span className="lp-float lp-float-bottom" aria-hidden="true">📈 Track your progress</span>
            </div>
        </section>
    );
}

// Devient "true" quand l'élément apparaît à l'écran
function useReveal() {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return [ref, visible];
}

function Features() {
    const [ref, visible] = useReveal();

    return (
        <section className="lp-section" id="features">
            <SectionHeading
                label="LEARN SMARTER"
                title="Everything you need to improve your English"
                text="Discover tools designed to help you learn, practice and progress."
            />
            <div ref={ref} className={`lp-grid lp-bento lp-reveal ${visible ? "is-shown" : ""}`}>
                {FEATURES.map(({ icon, title, text, tags }, index) => (
                    <article key={title} className="lp-card lp-feature">
                        <span className="lp-card-icon">{icon}</span>
                        {/* Onde vocale sur la grande carte */}
                        {index === 0 && (
                            <div className="lp-wave" aria-hidden="true">
                                {Array.from({ length: 28 }, (_, i) => (
                                    <i key={i} style={{ animationDelay: `${(i % 7) * -0.17}s` }} />
                                ))}
                            </div>
                        )}
                        <h3>{title}</h3>
                        <p>{text}</p>
                        <ul className="lp-tags">
                            {tags.map((tag) => (
                                <li key={tag}>{tag}</li>
                            ))}
                        </ul>
                        <Link to="/signup" className="lp-card-link">
                            Try it <span>→</span>
                        </Link>
                    </article>
                ))}
            </div>
        </section>
    );
}

function HowItWorks() {
    const [ref, visible] = useReveal();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);

    // L'étape active change toute seule, sauf pendant le survol
    useEffect(() => {
        if (!visible || paused) return;
        const timer = setTimeout(() => setActive((active + 1) % STEPS.length), 2500);
        return () => clearTimeout(timer);
    }, [active, visible, paused]);

    return (
        <section className="lp-section lp-section-tinted" id="how-it-works">
            <SectionHeading
                label="YOUR LEARNING JOURNEY"
                title="Three steps to better English"
                text="From your first login to real progress."
            />
            <div
                ref={ref}
                className={`lp-steps lp-reveal ${visible ? "is-shown" : ""}`}
                onMouseLeave={() => setPaused(false)}
            >
                {STEPS.map(({ icon, title, text }, index) => (
                    <article
                        key={title}
                        className={`lp-step-item ${index <= active ? "is-done" : ""} ${index === active ? "is-active" : ""}`}
                        onMouseEnter={() => {
                            setActive(index);
                            setPaused(true);
                        }}
                    >
                        <span className="lp-step-number">{index + 1}</span>
                        <div className="lp-step-body">
                            <span className="lp-step-icon">{icon}</span>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

function About() {
    return (
        <section className="lp-about" id="about">
            <h2>Make English part of your everyday life.</h2>
            <p>
                EnglishMate combines AI-powered learning and personalized practice
                to make your English journey easier and more effective.
            </p>
            <Link to="/signup" className="lp-btn lp-btn-light">Start Your Journey</Link>
        </section>
    );
}

function LandingPage() {
    return (
        <div className="landing-page">
            <Navbar />
            <main>
                <Hero />
                <Features />
                <HowItWorks />
                <About />
            </main>
            <footer className="lp-footer">
                <div className="lp-footer-top">
                    <div>
                        <Logo />
                        <p>Learn English. Build confidence. Grow every day.</p>
                    </div>
                    <nav>
                        {NAV_LINKS.map(({ href, label }) => (
                            <a key={href} href={href}>{label}</a>
                        ))}
                        <Link to="/login">Log in</Link>
                        <Link to="/signup">Sign up</Link>
                    </nav>
                </div>
                <small>© 2026 EnglishMate. All rights reserved.</small>
            </footer>
        </div>
    );
}

export default LandingPage;