
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

import {
  ArrowLeft,
  MonitorUp,
  Sparkles,
  ShieldCheck,
  StopCircle,
  Send,
  MessageCircle,
  LoaderCircle,
  Volume2,
  BookOpen
} from "lucide-react";

import { usePracticeTracker } from "../../components/PracticeTracker";
import API_BASE_URL from "../../api";
import "./ScreenShare.css";

function ScreenShare() {
  const [isSharing, setIsSharing] = useState(false);
  const { setScreenShareActive } = usePracticeTracker();
  useEffect(() => {
    setScreenShareActive(isSharing);

    return () => {
      setScreenShareActive(false);
    };
  }, [isSharing, setScreenShareActive]);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [conversations, setConversations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const messagesEndRef = useRef(null);

  const navigate = useNavigate();

  // =====================================
  // GO BACK TO DASHBOARD
  // =====================================

  const goBack = () => {
    if (isSharing) {
      stopScreenShare();
    }

    navigate("/dashboard");
  };

  // =====================================
  // ATTACH SCREEN STREAM TO VIDEO
  // =====================================

  useEffect(() => {
    if (isSharing && videoRef.current && streamRef.current) {
      const video = videoRef.current;

      video.srcObject = streamRef.current;

      video.play().catch((err) => {
        console.error("Video playback error:", err);
        setError("Unable to play the shared screen.");
      });
    }
  }, [isSharing]);

  // =====================================
  // AUTO SCROLL CHAT
  // =====================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  // =====================================
  // LOAD CONVERSATION HISTORY
  // =====================================

  useEffect(() => {
    const loadConversations = async () => {
      try {
        setHistoryLoading(true);
        setHistoryError("");

        const storedUser = JSON.parse(
          localStorage.getItem("englishmate_user") || "{}"
        );

        if (!storedUser.token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(`${API_BASE_URL}/api/gemini/conversations`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${storedUser.token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load history.");
        }

        setConversations(data);
      } catch (err) {
        console.error("History loading error:", err);
        setHistoryError(err.message);
      } finally {
        setHistoryLoading(false);
      }
    };

    loadConversations();
  }, []);

  // =====================================
  // START SCREEN SHARING
  // =====================================

  const startScreenShare = async () => {
    try {
      setError("");
      setMessages([]);
      setConversationId(null);
      setSelectedConversation(false);

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });

      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];

      if (!videoTrack) {
        throw new Error("No video track found.");
      }

      videoTrack.onended = stopScreenShare;

      setIsSharing(true);
    } catch (err) {
      console.error("Screen sharing error:", err);
      setError(err.message || "Unable to start screen sharing.");
    }
  };

  // =====================================
  // STOP SCREEN SHARING
  // =====================================

  const stopScreenShare = () => {
    const stream = streamRef.current;

    if (stream) {
      stream.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsSharing(false);
    setQuestion("");
    setError("");
    setLoading(false);
  };

  // =====================================
  // OPEN PREVIOUS CONVERSATION
  // =====================================

  const openConversation = async (id) => {
    try {
      setHistoryError("");

      const storedUser = JSON.parse(
        localStorage.getItem("englishmate_user") || "{}"
      );

      if (!storedUser.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
          `${API_BASE_URL}/api/gemini/conversations/${id}/messages`,
          {
              method: "GET",
              headers: {
                  Authorization: `Bearer ${storedUser.token}`
              }
          }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load conversation.");
      }

      setConversationId(id);

      setMessages(
        data.map((message) => ({
          role: message.role,
          text: message.content
        }))
      );

      setSelectedConversation(true);
    } catch (err) {
      console.error("Conversation loading error:", err);
      setHistoryError(err.message);
    }
  };

  // =====================================
  // SEND QUESTION TO GEMINI
  // =====================================

  const askGemini = async () => {
    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    if (!videoRef.current || !videoRef.current.videoWidth) {
      setError("The shared screen is not ready yet.");
      return;
    }

    try {
      setError("");
      setLoading(true);
      setQuestion("");

      setMessages((previous) => [
        ...previous,
        { role: "user", text: userQuestion }
      ]);

      const video = videoRef.current;
      const canvas = document.createElement("canvas");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to capture the screen.");
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      const imageBase64 = dataUrl.split(",")[1];

      const storedUser = JSON.parse(
        localStorage.getItem("englishmate_user") || "{}"
      );

      if (!storedUser.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`${API_BASE_URL}/api/gemini/analyze-image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${storedUser.token}`
        },
        body: JSON.stringify({
          imageBase64,
          mimeType: "image/jpeg",
          question: userQuestion,
          ...(conversationId !== null && { conversationId })
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gemini analysis failed.");
      }

      if (data.conversationId) {
        setConversationId(data.conversationId);

        setConversations((previous) => {
          const exists = previous.some(
            (conversation) => conversation.id === data.conversationId
          );

          if (exists) return previous;

          return [
            {
              id: data.conversationId,
              title: userQuestion,
              createdAt: new Date().toISOString()
            },
            ...previous
          ];
        });
      }

      setMessages((previous) => [
        ...previous,
        { role: "ai", text: data.answer }
      ]);
    } catch (err) {
      console.error("Gemini analysis error:", err);
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="screen-share-page">

      <button
        type="button"
        className="back-button"
        onClick={goBack}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      {!isSharing ? (

        // =====================================
        // WELCOME PAGE + HISTORY
        // =====================================

        <main className="screen-share-welcome-layout">

          {/* LEFT: WELCOME SECTION */}

          <section className="welcome-main">

            <div className="welcome-badge">
              <Sparkles size={16} />
              YOUR PERSONAL AI TUTOR
            </div>

            <div className="welcome-icon">
              <MonitorUp size={48} />
            </div>

            <h1>Screen Share Mode</h1>

            <p className="welcome-description">
              Share your screen with your AI English tutor.
              Learn new words, understand difficult content
              and practice English while browsing.
            </p>

            <button
              type="button"
              className="share-screen-button"
              onClick={startScreenShare}
            >
              <MonitorUp size={20} />
              Share my screen
            </button>

            <div className="privacy-note">
              <ShieldCheck size={17} />
              Your learning session is private.
            </div>

            {error && (
              <p className="screen-share-error">
                {error}
              </p>
            )}

            <div className="welcome-features">

              <div>
                <BookOpen size={21} />
                <span>Understand content</span>
              </div>

              <div>
                <MessageCircle size={21} />
                <span>Ask questions</span>
              </div>

              <div>
                <Volume2 size={21} />
                <span>Improve your English</span>
              </div>

            </div>

          </section>

          {/* RIGHT: CONVERSATION HISTORY */}

          <aside className="history-panel">

            <div className="history-header">
              <div>
                <h2>Conversation History</h2>
                <p>
                  Continue learning from your previous sessions.
                </p>
              </div>
            </div>

            {historyLoading && (
              <p className="history-status">
                Loading your conversations...
              </p>
            )}

            {historyError && (
              <p className="screen-share-error">
                {historyError}
              </p>
            )}

            {!historyLoading && conversations.length === 0 && (
              <p className="history-empty">
                No previous conversations yet.
              </p>
            )}

            <div className="history-list">

              {conversations.map((conversation) => (
                <button
                  type="button"
                  key={conversation.id}
                  className={`history-item ${
                    conversationId === conversation.id ? "active" : ""
                  }`}
                  onClick={() => openConversation(conversation.id)}
                >
                  <MessageCircle size={18} />

                  <span>
                    <strong>{conversation.title}</strong>

                    <small>
                      {conversation.createdAt
                        ? new Date(conversation.createdAt).toLocaleString()
                        : ""}
                    </small>
                  </span>
                </button>
              ))}

            </div>

            {selectedConversation && (
              <div className="history-messages">

                <h3>Previous Messages</h3>

                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`chat-message ${
                      message.role === "user"
                        ? "user-message"
                        : "ai-message"
                    }`}
                  >
                    <span className="message-author">
                      {message.role === "user"
                        ? "You"
                        : "EnglishMate AI"}
                    </span>

                    <p>{message.text}</p>
                  </div>
                ))}

              </div>
            )}

          </aside>

        </main>

      ) : (

        // =====================================
        // ACTIVE SCREEN SHARING WORKSPACE
        // =====================================

        <main className="screen-workspace">

          <header className="workspace-header">

            <div>
              <span className="workspace-eyebrow">
                ENGLISHMATE AI LEARNING
              </span>

              <h1>Screen Share Mode</h1>

              <p>
                Learn and explore with your AI English tutor.
              </p>
            </div>

            <div className="live-indicator">
              <span></span>
              SCREEN SHARING
            </div>

          </header>

          <div className="workspace-grid">

            {/* LEFT: SCREEN PREVIEW */}

            <section className="screen-panel">

              <div className="panel-header">

                <div className="panel-title">
                  <MonitorUp size={19} />
                  <h2>Your shared screen</h2>
                </div>

                <span className="live-tag">LIVE</span>

              </div>

              <div className="video-container">

                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                />

                {!videoRef.current?.videoWidth && (
                  <div className="video-placeholder">
                    <MonitorUp size={34} />
                    <p>Connecting to your screen...</p>
                  </div>
                )}

              </div>

              <div className="screen-panel-footer">

                <div className="screen-status">
                  <span></span>
                  Your screen is being shared
                </div>

                <button
                  type="button"
                  className="stop-sharing-button"
                  onClick={stopScreenShare}
                >
                  <StopCircle size={17} />
                  Stop sharing
                </button>

              </div>

              <div className="screen-tip">
                <Sparkles size={18} />

                <div>
                  <strong>Learning tip</strong>

                  <p>
                    Ask your tutor to explain any difficult
                    word, sentence or exercise on your screen.
                  </p>
                </div>
              </div>

            </section>

            {/* RIGHT: AI CONVERSATION */}

            <section className="tutor-panel">

              <div className="tutor-header">

                <div className="tutor-avatar">
                  <Sparkles size={23} />
                </div>

                <div className="tutor-info">
                  <h2>Your AI English Tutor</h2>

                  <span>
                    <span className="online-dot"></span>
                    Ready to help you
                  </span>
                </div>

              </div>

              <div className="conversation-area">

                {messages.length === 0 && !loading ? (

                  <div className="empty-conversation">

                    <div className="empty-chat-icon">
                      <MessageCircle size={30} />
                    </div>

                    <h3>Let's learn together!</h3>

                    <p>
                      Ask me anything about the content
                      displayed on your shared screen.
                    </p>

                    <div className="suggested-question">
                      "Can you explain this in simple English?"
                    </div>

                    <div className="suggested-question">
                      "What does this word mean?"
                    </div>

                  </div>

                ) : (

                  <div className="messages-list">

                    {messages.map((message, index) => (
                      <div
                        key={index}
                        className={`chat-message ${
                          message.role === "user"
                            ? "user-message"
                            : "ai-message"
                        }`}
                      >
                        <span className="message-author">
                          {message.role === "user"
                            ? "You"
                            : "EnglishMate AI"}
                        </span>

                        <p>{message.text}</p>
                      </div>
                    ))}

                    {loading && (
                      <div className="ai-thinking">
                        <LoaderCircle
                          size={18}
                          className="loading-icon"
                        />

                        Your tutor is thinking...
                      </div>
                    )}

                    <div ref={messagesEndRef} />

                  </div>

                )}

              </div>

              {error && (
                <div className="chat-error">
                  {error}
                </div>
              )}

              <form
                className="chat-input-area"
                onSubmit={(event) => {
                  event.preventDefault();
                  askGemini();
                }}
              >

                <textarea
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Ask your tutor about your screen..."
                  rows={3}
                  disabled={loading}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      askGemini();
                    }
                  }}
                />

                <div className="chat-input-footer">

                  <span>Press Enter to send</span>

                  <button
                    type="submit"
                    className="send-message-button"
                    disabled={loading || !question.trim()}
                    aria-label="Send message"
                  >
                    {loading ? (
                      <LoaderCircle
                        size={19}
                        className="loading-icon"
                      />
                    ) : (
                      <Send size={19} />
                    )}
                  </button>

                </div>

              </form>

              <div className="tutor-footer">
                <ShieldCheck size={14} />
                EnglishMate AI · Your learning companion
              </div>

            </section>

          </div>

        </main>

      )}

    </div>
  );
}

export default ScreenShare;
