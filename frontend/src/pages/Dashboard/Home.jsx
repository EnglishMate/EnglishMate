
import { useState, useEffect } from "react";
import { MessageCircle, Phone, MonitorUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

import ModeCard from "../../components/ModeCard";
import API_BASE_URL from "../../api";
import "../../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  const [subscription, setSubscription] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);

  // Vérifier l'abonnement depuis le backend
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const storedUser = localStorage.getItem("englishmate_user");

        if (!storedUser) {
          setSubscription(null);
          return;
        }

        const user = JSON.parse(storedUser);

        if (!user.token) {
          setSubscription(null);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/subscription/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to retrieve subscription."
          );
        }

        setSubscription(data);

      } catch (error) {
        console.error("Subscription verification error:", error);
        setSubscription(null);
      } finally {
        setSubscriptionLoading(false);
      }
    };

    fetchSubscription();
  }, []);

  // Vérifier si l'utilisateur possède un abonnement Premium actif
  const hasPremium =
    !subscriptionLoading &&
    subscription?.subscriptionStatus === "ACTIVE" &&
    ["MONTHLY", "YEARLY"].includes(subscription?.subscriptionType);

  // Redirection selon l'abonnement
  const handlePremiumClick = (path) => {
    if (subscriptionLoading) return;

    if (!hasPremium) {
      navigate("/offers");
      return;
    }

    navigate(path);
  };

  return (
    <div className="dashboard-home">

      <div className="welcome-section">
        <h1>Welcome to EnglishMate AI!</h1>

        <p>
          Practice English, improve your skills and gain confidence
          with your personal AI tutor.
        </p>
      </div>

      <section className="learning-section">

        <div className="section-heading">
          <h2>Learning Modes</h2>

          <p>
            Choose how you want to practice English today.
          </p>
        </div>

        <div className="modes-grid">

          {/* Chat Mode : gratuit pour tous */}
          <ModeCard
              title="Chat Mode"
              description="Practice English through text conversations with your AI tutor."
              icon={MessageCircle}
              premium={false}
              onClick={() => navigate("/chat")}
          />

          {/* Call Mode : Premium */}
          <ModeCard
            title="Call Mode"
            description="Improve your speaking skills through voice conversations with AI."
            icon={Phone}
            premium={true}
            unlocked={hasPremium}
            onClick={() => handlePremiumClick("/choose-tutor")}
          />

          {/* Screen Share Mode : Premium */}
          <ModeCard
            title="Screen Share Mode"
            description="Share your screen and learn English with interactive assistance."
            icon={MonitorUp}
            premium={true}
            unlocked={hasPremium}
            onClick={() => handlePremiumClick("/screen-share")}
          />

        </div>

      </section>

    </div>
  );
}

export default Home;
