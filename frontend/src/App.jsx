
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import "./App.css";
import "./styles/Home.css";

import Sidebar from "./components/Sidebar";
import Home from "./pages/Dashboard/Home";
import Progress from "./pages/Dashboard/Progress";
import Offers from "./pages/offers/Offers";
import SignupFlow from "./pages/auth/SignupFlow";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import PlacementTest from "./pages/placement/PlacementTest";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import ChooseTutor from "./pages/ChooseTutor";
import CallMode from "./pages/call/CallMode";
import ScreenShare from "./pages/screen-share/ScreenShare";
import Chat from "./components/chat/Chat";
import { PracticeTrackerProvider } from "./components/PracticeTracker";
// Page d'accueil publique
function LandingPage() {
  return (
    <div className="landing-page">
      <header className="navbar">
        <Link to="/" className="logo">
          <img src="/logo.png" alt="EnglishMate Logo" />
          <span>EnglishMate</span>
        </Link>

        <nav className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About us</a>
        </nav>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">
            Log in
          </Link>
          <Link to="/signup" className="signup-btn">
            Sign up
          </Link>
        </div>
      </header>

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
              <Link to="/signup" className="primary-btn">
                Get Started
              </Link>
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
                Practice English naturally with AI through
                Chat, Call and Screen Share modes.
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

        <section className="how-it-works" id="how-it-works">
          <div className="section-heading">
            <span>YOUR LEARNING JOURNEY</span>
            <h2>Three steps to better English</h2>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <span>01</span>
              <h3>Create your account</h3>
              <p>
                Tell us about your goals and current English level.
              </p>
            </article>

            <article className="step-card">
              <span>02</span>
              <h3>Start practicing</h3>
              <p>
                Chat with AI, take tests and learn every day.
              </p>
            </article>

            <article className="step-card">
              <span>03</span>
              <h3>Track your progress</h3>
              <p>
                Measure your improvement and reach your goals.
              </p>
            </article>
          </div>
        </section>

        <section className="about" id="about">
          <h2>Make English part of your everyday life.</h2>
          <p>
            EnglishMate combines AI-powered learning and
            personalized practice to make your English journey
            easier and more effective.
          </p>
          <Link to="/signup" className="primary-btn">
            Start Your Journey
          </Link>
        </section>
      </main>

      <footer className="footer">
        <p>Learn English. Build confidence. Grow every day.</p>
        <span>© 2026 EnglishMate. All rights reserved.</span>
      </footer>
    </div>
  );
}

// Dashboard de l'apprenant
function LearnerDashboard() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Home />
      </main>
    </div>
  );
}

// Application principale et navigation
function App() {
  return (
      <BrowserRouter>
        <PracticeTrackerProvider>
          <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <div className="app-layout">
                  <Sidebar />
                  <main className="main-content">
                    <Chat />
                  </main>
                </div>
              </ProtectedRoute>
            }
        />
        <Route path="/signup" element={<SignupFlow />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/placement-test"
          element={<PlacementTest />}
        />

        {/* Dashboard protégé */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <LearnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
            path="/dashboard/progress"
            element={
              <ProtectedRoute>
                <div className="app-layout">
                  <Sidebar />
                  <main className="main-content">
                    <Progress />
                  </main>
                </div>
              </ProtectedRoute>
            }
        />
        <Route
          path="/offers"
          element={
            <ProtectedRoute>
              <div className="app-layout">
                <Sidebar />
                <main className="main-content">
                  <Offers />
                </main>
              </div>
            </ProtectedRoute>
          }
        />

        {/* Sélection du tuteur IA */}
        <Route
          path="/choose-tutor"
          element={
            <ProtectedRoute>
              <ChooseTutor />
            </ProtectedRoute>
          }
        />

        {/* Conversation vocale avec l'IA */}
        <Route
          path="/call"
          element={
            <ProtectedRoute>
              <CallMode />
            </ProtectedRoute>
          }
        />
        {/* Partage d'écran avec l'IA */}
        <Route
          path="/screen-share"
          element={
            <ProtectedRoute>
              <ScreenShare />
            </ProtectedRoute>
          }
        />
          </Routes>
        </PracticeTrackerProvider>
      </BrowserRouter>
  );
}

export default App;
