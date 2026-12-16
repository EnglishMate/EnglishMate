
import { Lock } from "lucide-react";
import "../styles/ModeCard.css";

function ModeCard({ title, description, icon: Icon, premium, onClick }) {
    return (
        <div
            className={`mode-card ${onClick && !premium ? "clickable" : ""}`}
            onClick={!premium ? onClick : undefined}
            role={!premium && onClick ? "button" : undefined}
            tabIndex={!premium && onClick ? 0 : undefined}
            onKeyDown={(e) => {
                if (!premium && onClick && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onClick();
                }
            }}
        >
            <div className="mode-card-top">
                <div className="mode-icon">
                    <Icon size={30} strokeWidth={1.8} />
                </div>

                {premium ? (
                    <span className="premium-badge">
                        <Lock size={13} />
                        PREMIUM
                    </span>
                ) : (
                    <span className="free-badge">FREE</span>
                )}
            </div>

            <div className="mode-card-content">
                <h3>{title}</h3>
                <p>{description}</p>
            </div>

            <div className="mode-card-footer">
                <span>
                    {premium
                        ? "Unlock this mode"
                        : onClick
                            ? "Start practicing"
                            : "Start practicing"}
                </span>
                <span className="mode-arrow">→</span>
            </div>
        </div>
    );
}

export default ModeCard;
