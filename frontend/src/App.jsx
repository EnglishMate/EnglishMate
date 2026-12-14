
import './App.css';

function App() {
  return (
      <div className="landing-page">

        {/* Navigation */}
        <header className="navbar">
          <a href="/" className="logo">
            <img src="/logo.png" alt="EnglishMate Logo" />
            <span>EnglishMate</span>
          </a>

          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About us</a>
          </nav>

          <div className="nav-buttons">
            <a href="/login" className="login-btn">Log in</a>
            <a href="/signup" className="signup-btn">Sign up</a>
          </div>
        </header>

        {/* Hero Section */}
        <main>
          <section className="hero">

            <div className="hero-content">
            <span className="hero-label">
              YOUR PERSONAL AI ENGLISH PARTNER
            </span>

              <h1>
                Speak English
                <br />
                with <span>confidence.</span>
              </h1>

              <p>
                Improve your English through personalized AI
                conversations, interactive tests and daily practice.
                Your journey to fluency starts here.
              </p>

              <div className="hero-buttons">
                <a href="/signup" className="primary-btn">
                  Get Started
                </a>

                <a href="#features" className="secondary-btn">
                  Explore Features
                </a>
              </div>

              <div className="hero-note">
                Start learning at your own pace.
              </div>
            </div>

            <div className="hero-visual">
              <div className="chat-card">
                <div className="chat-header">
                  <div className="ai-avatar">AI</div>
                  <div>
                    <h3>Your English Partner</h3>
                    <span>Ready to practice</span>
                  </div>
                </div>

                <div className="chat-message ai-message">
                  Hello! How was your day today?
                </div>

                <div className="chat-message user-message">
                  It was very good, thank you!
                </div>

                <div className="chat-message ai-message">
                  Great! Let's practice English together.
                </div>

                <div className="chat-input">
                  Write your message...
                  <span>➤</span>
                </div>
              </div>
            </div>

          </section>

          {/* Features Section */}
          <section className="features" id="features">
            <div className="section-heading">
              <span>LEARN SMARTER</span>
              <h2>Everything you need to improve your English</h2>
              <p>
                Discover tools designed to help you learn,
                practice and progress.
              </p>
            </div>

            <div className="features-grid">
              <article className="feature-card">
                <h3>AI Conversations</h3>
                <p>
                  Practice English naturally with AI through Chat, Call and Screen Share modes.
                </p>
              </article>

              <article className="feature-card">
                <h3>English Tests</h3>
                <p>
                  Test your knowledge and discover your English level.
                </p>
              </article>

              <article className="feature-card">
                <h3>Track Your Progress</h3>
                <p>
                  Follow your learning journey and celebrate
                  your improvements.
                </p>
              </article>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="how-it-works" id="how-it-works">
            <div className="section-heading">
              <span>YOUR LEARNING JOURNEY</span>
              <h2>Three steps to better English</h2>
            </div>

            <div className="steps-grid">
              <article className="step-card">
                <span>01</span>
                <h3>Create your account</h3>
                <p>Tell us about your goals and current English level.</p>
              </article>

              <article className="step-card">
                <span>02</span>
                <h3>Start practicing</h3>
                <p>Chat with AI, take tests and learn every day.</p>
              </article>

              <article className="step-card">
                <span>03</span>
                <h3>Track your progress</h3>
                <p>Measure your improvement and reach your goals.</p>
              </article>
            </div>
          </section>

          {/* About Section */}
          <section className="about" id="about">
            <h2>Make English part of your everyday life.</h2>
            <p>
              EnglishMate combines AI-powered learning and
              personalized practice to make your English journey
              easier and more effective.
            </p>
            <a href="/signup" className="primary-btn">
              Start Your Journey
            </a>
          </section>

        </main>

        {/* Footer */}
        <footer className="footer">
          <p>Learn English. Build confidence. Grow every day.</p>
          <span>© 2026 EnglishMate. All rights reserved.</span>
        </footer>

      </div>
  );
}

export default App;
