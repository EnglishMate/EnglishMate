
import { Lock, CheckCircle } from "lucide-react";
import "../styles/ModeCard.css";

function ModeCard({
  title,
  description,
  icon: Icon,
  premium = false,
  unlocked = false,
  onClick
}) {
  const locked = premium && !unlocked;

  const handleKeyDown = (event) => {
    if (onClick && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`mode-card ${locked ? "mode-card-locked" : ""}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="mode-card-top">

        <div className="mode-icon">
          <Icon size={30} strokeWidth={1.8} />
        </div>

        {premium ? (
          locked ? (
            <span className="premium-badge">
              <Lock size={13} />
              PREMIUM
            </span>
          ) : (
            <span className="active-badge">
              <CheckCircle size={13} />
              ACTIVE
            </span>
          )
        ) : (
          <span className="free-badge">
            FREE
          </span>
        )}

      </div>

      <div className="mode-card-content">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <div className="mode-card-footer">
        <span>
          {locked ? "Unlock this mode" : "Start practicing"}
        </span>

        <span className="mode-arrow">→</span>
      </div>
    </div>
  );
}

export default ModeCard;
