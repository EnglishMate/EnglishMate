
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import "../styles/ChooseTutor.css";

const tutors = [
    {
        id: "emma",
        name: "Emma",
        accent: "American",
        personality: "Friendly & energetic",
        description: "A cheerful teacher who makes learning English fun.",
        image: "/avatars/Emma.png"
    },
    {
        id: "james",
        name: "James",
        accent: "British",
        personality: "Professional & calm",
        description: "A confident teacher who helps you speak naturally.",
        image: "/avatars/James.png"
    },
    {
        id: "sophia",
        name: "Sophia",
        accent: "American",
        personality: "Friendly & patient",
        description: "A supportive teacher who helps you gain confidence.",
        image: "/avatars/Sophia.png"
    },
    {
        id: "oliver",
        name: "Oliver",
        accent: "British",
        personality: "Academic & intelligent",
        description: "A thoughtful teacher who helps improve your English.",
        image: "/avatars/Oliver.png"
    }
];

function ChooseTutor() {
    const navigate = useNavigate();
    const [selectedTutor, setSelectedTutor] = useState("emma");

    const handleContinue = () => {
        const tutor = tutors.find(item => item.id === selectedTutor);

        localStorage.setItem("englishmate_selected_tutor", JSON.stringify(tutor));

        navigate("/call");
    };

    return (
        <div className="choose-tutor-page">
            <button className="tutor-back-button" onClick={() => navigate(-1)}>
                <ArrowLeft size={20} />
                Back
            </button>

            <div className="choose-tutor-header">
                <span className="tutor-small-label">ENGLISHMATE AI</span>
                <h1>Choose your AI teacher</h1>
                <p>
                    Meet your personal English partner.
                    Choose the teacher you would love to talk to!
                </p>
            </div>

            <div className="tutors-grid">
                {tutors.map(tutor => (
                    <div
                        key={tutor.id}
                        className={`tutor-card ${
                            selectedTutor === tutor.id ? "selected" : ""
                        }`}
                        onClick={() => setSelectedTutor(tutor.id)}
                    >
                        {selectedTutor === tutor.id && (
                            <div className="tutor-check">
                                <Check size={17} />
                            </div>
                        )}

                        <div className="tutor-image-container">
                            <img
                                src={tutor.image}
                                alt={tutor.name}
                                className="tutor-image"
                            />
                        </div>

                        <h2>{tutor.name}</h2>
                        <span className="tutor-personality">
                            {tutor.personality}
                        </span>

                        <p>{tutor.description}</p>

                        <span className="tutor-accent">
                            {tutor.accent} accent
                        </span>
                    </div>
                ))}
            </div>

            <button className="choose-tutor-continue" onClick={handleContinue}>
                Start conversation
                <ArrowRight size={19} />
            </button>
        </div>
    );
}

export default ChooseTutor;
