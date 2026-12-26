import { useState, useEffect } from "react";
import {
  Check,
  Sparkles,
  MessageCircle,
  Phone,
  MonitorUp,
  X,
  CalendarDays,
  Crown,
  CreditCard
} from "lucide-react";
import API_BASE_URL from "../../api";
import "./Offers.css";

function Offers() {
  const features = [
    "Unlimited Chat Mode practice",
    "AI Call Mode conversations",
    "Interactive Screen Share with AI tutor",
    "Personalized English learning",
    "Track your learning progress",
    "Practice anytime, at your own pace"
  ];

  const [subscription, setSubscription] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [activating, setActivating] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Récupérer le token après la connexion
  const getToken = () => {
    const storedUser = localStorage.getItem("englishmate_user");

    if (!storedUser) {
      throw new Error("Please log in to view your subscription.");
    }

    const user = JSON.parse(storedUser);

    if (!user.token) {
      throw new Error(
          "Authentication token not found. Please log in again."
      );
    }

    return user.token;
  };

  // Récupérer l'abonnement actuel depuis le backend
  const fetchSubscription = async () => {
    try {
      setPageLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(`${API_BASE_URL}/api/subscription/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
            data.error ||
            data.message ||
            "Unable to load subscription."
        );
      }

      setSubscription(data);

    } catch (err) {
      console.error("Subscription loading error:", err);
      setError(err.message);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  // Activer l'abonnement après validation du formulaire simulé
  const handleChoosePlan = async (plan) => {
    try {
      setActivating(plan);
      setError("");
      setSuccess("");

      const token = getToken();

      const response = await fetch(`${API_BASE_URL}/api/subscription/activate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          subscriptionType: plan
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
            data.error ||
            data.message ||
            "Subscription activation failed."
        );
      }

      // Mettre à jour l'abonnement affiché
      setSubscription(data);

      // Mettre à jour les informations stockées localement
      const storedUser = JSON.parse(
          localStorage.getItem("englishmate_user")
      );

      localStorage.setItem(
          "englishmate_user",
          JSON.stringify({
            ...storedUser,
            subscriptionType: data.subscriptionType,
            subscriptionStatus: data.subscriptionStatus
          })
      );

      // Fermer le formulaire de paiement
      setSelectedPlan(null);

      setSuccess(
          `Your ${plan.toLowerCase()} subscription has been activated successfully!`
      );

    } catch (err) {
      console.error("Subscription activation error:", err);
      setError(err.message);
    } finally {
      setActivating("");
    }
  };

  // Formater les dates reçues du backend
  const formatDate = (date) => {
    if (!date) return "Not available";

    let parsedDate;

    if (Array.isArray(date)) {
      const [
        year,
        month,
        day,
        hour = 0,
        minute = 0,
        second = 0
      ] = date;

      parsedDate = new Date(
          year,
          month - 1,
          day,
          hour,
          minute,
          second
      );
    } else {
      parsedDate = new Date(date);
    }

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const currentPlan = subscription?.subscriptionType || "FREE";

  const getPlanPrice = (plan) => {
    if (plan === "MONTHLY") return "$5 / month";
    if (plan === "YEARLY") return "$40 / year";
    return "$0";
  };

  const getPlanName = (plan) => {
    if (plan === "MONTHLY") return "Monthly Plan";
    if (plan === "YEARLY") return "Yearly Plan";
    return "Free Plan";
  };

  return (
      <div className="offers-page">

        {/* Hero section */}
        <section className="offers-hero">
        <span className="offers-label">
          <Sparkles size={16} />
          ENGLISHMATE PREMIUM
        </span>

          <h1>Unlock your English potential</h1>

          <p>
            Take your English learning to the next level with
            personalized AI conversations and powerful learning tools.
          </p>
        </section>

        {/* Current subscription */}
        <section className="subscription-card">

          <div className="subscription-card-header">

            <div className="subscription-icon">
              <Crown size={24} />
            </div>

            <div className="subscription-heading">
              <h2>Your current subscription</h2>
              <p>Your EnglishMate membership</p>
            </div>

            {!pageLoading && subscription && (
                <span
                    className={`subscription-status ${
                        subscription.subscriptionStatus === "ACTIVE"
                            ? "status-active"
                            : "status-expired"
                    }`}
                >
              {subscription.subscriptionStatus}
            </span>
            )}

          </div>

          {pageLoading ? (
              <p className="subscription-loading">
                Loading subscription...
              </p>
          ) : subscription ? (
              <>
                <div className="subscription-plan">

                  <div>
                <span className="subscription-label">
                  Current plan
                </span>

                    <h3>
                      {getPlanName(subscription.subscriptionType)}
                    </h3>
                  </div>

                  <strong className="subscription-price">
                    {getPlanPrice(subscription.subscriptionType)}
                  </strong>

                </div>

                {(subscription.subscriptionStart || subscription.subscriptionEnd) && (
                    <div className="subscription-details">

                      <div className="subscription-detail-item">
                        <CalendarDays size={19} />

                        <div>
                          <span>Start date</span>
                          <strong>
                            {formatDate(subscription.subscriptionStart)}
                          </strong>
                        </div>
                      </div>

                      <div className="subscription-detail-item">
                        <CalendarDays size={19} />

                        <div>
                          <span>Expiration date</span>
                          <strong>
                            {formatDate(subscription.subscriptionEnd)}
                          </strong>
                        </div>
                      </div>

                    </div>
                )}
              </>
          ) : (
              <p className="subscription-loading">
                Unable to retrieve your subscription.
              </p>
          )}

        </section>

        {/* Error and success messages */}
        {error && (
            <p className="subscription-error">
              {error}
            </p>
        )}

        {success && (
            <p className="subscription-success">
              <Check size={18} />
              {success}
            </p>
        )}

        {/* Pricing section */}
        <section className="pricing-section" id="plans">

          <div className="pricing-heading">
            <h2>Choose your plan</h2>
            <p>Invest in your English. Grow with confidence.</p>
          </div>

          <div className="pricing-grid">

            {/* Monthly plan */}
            <article className="pricing-card">

              <h3>Monthly</h3>

              <p className="plan-description">
                Flexibility to learn at your own pace.
              </p>

              <div className="plan-price">
                <span className="price">$5</span>
                <span className="price-period">/ month</span>
              </div>

              <p className="billing-info">
                Billed monthly
              </p>

              <button
                  type="button"
                  className="plan-button"
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setSelectedPlan("MONTHLY");
                  }}
                  disabled={
                      !!activating ||
                      pageLoading ||
                      currentPlan === "MONTHLY"
                  }
              >
                {currentPlan === "MONTHLY"
                    ? "Current Plan"
                    : "Choose Monthly"}
              </button>

            </article>

            {/* Yearly plan */}
            <article className="pricing-card featured-plan">

            <span className="popular-badge">
              BEST VALUE
            </span>

              <h3>Yearly</h3>

              <p className="plan-description">
                The best value for your learning journey.
              </p>

              <div className="plan-price">
                <span className="price">$40</span>
                <span className="price-period">/ year</span>
              </div>

              <p className="billing-info">
                Just $3.33 per month
              </p>

              <span className="savings-badge">
              Save $20 per year
            </span>

              <button
                  type="button"
                  className="plan-button"
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setSelectedPlan("YEARLY");
                  }}
                  disabled={
                      !!activating ||
                      pageLoading ||
                      currentPlan === "YEARLY"
                  }
              >
                {currentPlan === "YEARLY"
                    ? "Current Plan"
                    : "Choose Yearly"}
              </button>

            </article>

          </div>
        </section>

        {/* Premium features */}
        <section className="premium-features">

          <div className="pricing-heading">
            <h2>Everything you need to improve</h2>
            <p>All tools are included in both Premium plans.</p>
          </div>

          <div className="premium-features-grid">

            <article className="premium-feature">
              <span className="feature-icon"><MessageCircle size={22} /></span>
              <h3>Chat Mode</h3>
              <p>Practice through natural AI conversations.</p>
            </article>

            <article className="premium-feature">
              <span className="feature-icon"><Phone size={22} /></span>
              <h3>Call Mode</h3>
              <p>Improve your speaking and pronunciation.</p>
            </article>

            <article className="premium-feature">
              <span className="feature-icon"><MonitorUp size={22} /></span>
              <h3>Screen Share</h3>
              <p>Learn English with your AI tutor using your screen.</p>
            </article>

          </div>

          <ul className="features-list">
            {features.map((feature) => (
                <li key={feature}>
                  <Check size={18} />
                  {feature}
                </li>
            ))}
          </ul>

        </section>

        {/* Bottom section */}
        <section className="offers-bottom">
          <div>
            <h2>Ready to become more confident in English?</h2>
            <p>Start your learning journey with EnglishMate Premium.</p>
          </div>

          <a href="#plans" className="offers-bottom-button">View plans</a>
        </section>

        {/* Payment Form Modal */}
        {selectedPlan && (
            <div
                className="subscription-modal-overlay"
                onClick={(e) => {
                  if (
                      e.target === e.currentTarget &&
                      !activating
                  ) {
                    setSelectedPlan(null);
                  }
                }}
            >

              <div
                  className="subscription-modal payment-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="payment-title"
              >

                <button
                    type="button"
                    className="modal-close"
                    onClick={() => setSelectedPlan(null)}
                    disabled={!!activating}
                    aria-label="Close"
                >
                  <X size={20} />
                </button>

                <div className="modal-icon">
                  <CreditCard size={28} />
                </div>

                <h2 id="payment-title">
                  Complete your payment
                </h2>

                <p className="modal-description">
                  Enter the demonstration payment details to activate
                  your EnglishMate Premium subscription.
                </p>

                <div className="modal-plan-summary">
                  <span>{getPlanName(selectedPlan)}</span>

                  <strong>
                    {getPlanPrice(selectedPlan)}
                  </strong>
                </div>

                <form
                    className="payment-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleChoosePlan(selectedPlan);
                    }}
                >

                  <div className="payment-field">
                    <label htmlFor="cardholder">
                      Cardholder Name
                    </label>

                    <input
                        id="cardholder"
                        type="text"
                        placeholder="Demo User"
                        minLength={2}
                        required
                        autoComplete="off"
                    />
                  </div>

                  <div className="payment-field">
                    <label htmlFor="card-number">
                      Card Number
                    </label>

                    <input
                        id="card-number"
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        inputMode="numeric"
                        pattern="[0-9]{4} [0-9]{4} [0-9]{4} [0-9]{4}"
                        title="Use the fictional demo number: 4242 4242 4242 4242"
                        required
                        autoComplete="off"
                        maxLength={19}
                    />
                  </div>

                  <div className="payment-fields-row">

                    <div className="payment-field">
                      <label htmlFor="expiry-date">
                        Expiry Date
                      </label>

                      <input
                          id="expiry-date"
                          type="text"
                          placeholder="12/28"
                          pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                          title="Use the MM/YY format."
                          required
                          autoComplete="off"
                          maxLength={5}
                      />
                    </div>

                    <div className="payment-field">
                      <label htmlFor="cvv">
                        CVV
                      </label>

                      <input
                          id="cvv"
                          type="text"
                          placeholder="123"
                          inputMode="numeric"
                          pattern="[0-9]{3,4}"
                          required
                          autoComplete="off"
                          maxLength={4}
                      />
                    </div>

                  </div>

                  <div className="payment-demo-notice">
                    <strong>
                      Demo payment only
                    </strong>

                    <p>
                      Use fictional information only. No real payment
                      will be processed, and card details will not be
                      saved or sent to the backend.
                    </p>
                  </div>

                  {error && (
                      <p className="subscription-error">
                        {error}
                      </p>
                  )}

                  <button
                      type="submit"
                      className="modal-confirm-button"
                      disabled={!!activating}
                  >
                    {activating
                        ? "Processing..."
                        : `Pay Now — ${
                            selectedPlan === "MONTHLY"
                                ? "$5.00"
                                : "$40.00"
                        }`}
                  </button>

                  <button
                      type="button"
                      className="modal-cancel-button"
                      onClick={() => {
                        if (!activating) {
                          setSelectedPlan(null);
                          setError("");
                        }
                      }}
                      disabled={!!activating}
                  >
                    Cancel
                  </button>

                </form>

              </div>

            </div>
        )}

      </div>
  );
}

export default Offers;