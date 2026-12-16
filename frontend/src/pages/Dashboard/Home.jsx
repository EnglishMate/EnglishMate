
import { MessageCircle, Phone, MonitorUp } from "lucide-react";
import ModeCard from "../../components/ModeCard";
import { useNavigate } from "react-router-dom";

import "../../styles/Home.css";

function Home() {
    const navigate = useNavigate();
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
                    <p>Choose how you want to practice English today.</p>
                </div>

                <div className="modes-grid">

                    <ModeCard
                        title="Chat Mode"
                        description="Practice English through text conversations with your AI tutor."
                        icon={MessageCircle}
                        premium={false}
                    />

                    <ModeCard
                        title="Call Mode"
                        description="Improve your speaking skills through voice conversations with AI."
                        icon={Phone}
                        premium={false}
                        onClick={()=> navigate("/call")}
                    />

                    <ModeCard
                        title="Screen Share Mode"
                        description="Share your screen and learn English with interactive assistance."
                        icon={MonitorUp}
                        premium={true}
                    />

                </div>
            </section>

        </div>
    );
}

export default Home;