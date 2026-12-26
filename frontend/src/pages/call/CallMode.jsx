import { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import {
    Phone,
    Mic,
    MicOff,
    ArrowLeft,
    MessageCircle,
    Check,
    PhoneCall
} from "lucide-react";
import { usePracticeTracker } from "../../components/PracticeTracker";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../api";
import "../../styles/CallMode.css";

const tutors = [
    {
        id: "emma",
        name: "Emma",
        accent: "American",
        personality: "Friendly & energetic",
        description: "A cheerful teacher who makes learning fun.",
        image: "/avatars/Emma.png",
        voiceName: "Aoede"
    },
    {
        id: "james",
        name: "James",
        accent: "British",
        personality: "Professional & calm",
        description: "A confident teacher who helps you speak naturally.",
        image: "/avatars/James.png",
        voiceName: "Charon"
    },
    {
        id: "sophia",
        name: "Sophia",
        accent: "American",
        personality: "Friendly & patient",
        description: "A supportive teacher who builds your confidence.",
        image: "/avatars/Sophia.png",
        voiceName: "Kore"
    },
    {
        id: "oliver",
        name: "Oliver",
        accent: "British",
        personality: "Academic & intelligent",
        description: "A thoughtful teacher who helps improve your English.",
        image: "/avatars/Oliver.png",
        voiceName: "Fenrir"
    }
];

function CallMode() {
    const navigate = useNavigate();

    // Practice tracker
    const { setCallActive } = usePracticeTracker();

    const [selectedTutor, setSelectedTutor] = useState(() => {
        try {
            const savedTutor = JSON.parse(
                localStorage.getItem("englishmate_selected_tutor") || "null"
            );

            return tutors.find(tutor => tutor.id === savedTutor?.id)
                || tutors[0];
        } catch {
            return tutors[0];
        }
    });

    const [isCalling, setIsCalling] = useState(false);

    // Inform the practice tracker when the call is active
    useEffect(() => {
        setCallActive(isCalling);

        return () => {
            setCallActive(false);
        };
    }, [isCalling, setCallActive]);

    const [isMicActive, setIsMicActive] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isAiSpeaking, setIsAiSpeaking] = useState(false);

    const [callStatus, setCallStatus] = useState("Ready to practice");
    const [messages, setMessages] = useState([]);
    const [showConversation, setShowConversation] = useState(false);

    const sessionRef = useRef(null);
    const audioContextRef = useRef(null);
    const micRef = useRef(null);
    const nextStartTimeRef = useRef(0);
    const messagesEndRef = useRef(null);

    // Ringtone reference
    const ringtoneRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end"
        });
    }, [messages]);

    const chooseTutor = (tutor) => {
        if (isCalling || isConnecting) return;

        setSelectedTutor(tutor);

        localStorage.setItem(
            "englishmate_selected_tutor",
            JSON.stringify(tutor)
        );

        setCallStatus("Ready to practice with " + tutor.name);
    };

    const addTranscript = (role, text) => {
        if (!text || !text.trim()) return;

        setMessages(previous => {
            const lastMessage = previous[previous.length - 1];

            if (lastMessage && lastMessage.role === role) {
                return [
                    ...previous.slice(0, -1),
                    {
                        ...lastMessage,
                        text: lastMessage.text + text
                    }
                ];
            }

            return [...previous, { role, text }];
        });
    };

    // Start phone ringing sound
    const startRingtone = (audioContext) => {
        stopRingtone();

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 440;
        gain.gain.value = 0;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start();

        const ring = () => {
            if (audioContext.state === "closed") return;

            const now = audioContext.currentTime;

            gain.gain.cancelScheduledValues(now);
            gain.gain.setValueAtTime(0, now);
            gain.gain.setValueAtTime(0.18, now + 0.05);
            gain.gain.setValueAtTime(0, now + 0.45);
            gain.gain.setValueAtTime(0.18, now + 0.65);
            gain.gain.setValueAtTime(0, now + 1.05);
        };

        ring();

        const interval = setInterval(ring, 3000);

        ringtoneRef.current = {
            oscillator,
            gain,
            interval
        };
    };

    // Stop phone ringing sound
    const stopRingtone = () => {
        const ringtone = ringtoneRef.current;

        if (!ringtone) return;

        clearInterval(ringtone.interval);

        try {
            ringtone.oscillator.stop();
            ringtone.oscillator.disconnect();
            ringtone.gain.disconnect();
        } catch (error) {
            console.log("Ringtone already stopped.");
        }

        ringtoneRef.current = null;
    };

    // Play Gemini audio
    const playAudioChunk = (base64Audio) => {
        const audioContext = audioContextRef.current;

        if (!audioContext || audioContext.state === "closed") return;

        try {
            const binary = atob(base64Audio);
            const bytes = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }

            const pcm = new Int16Array(
                bytes.buffer,
                bytes.byteOffset,
                Math.floor(bytes.byteLength / 2)
            );

            const audioBuffer = audioContext.createBuffer(
                1,
                pcm.length,
                24000
            );

            const channel = audioBuffer.getChannelData(0);

            for (let i = 0; i < pcm.length; i++) {
                channel[i] = pcm[i] / 32768;
            }

            const source = audioContext.createBufferSource();

            source.buffer = audioBuffer;
            source.connect(audioContext.destination);

            const startTime = Math.max(
                audioContext.currentTime,
                nextStartTimeRef.current
            );

            setIsAiSpeaking(true);

            source.onended = () => {
                if (
                    audioContext.state !== "closed" &&
                    audioContext.currentTime >= nextStartTimeRef.current - 0.03
                ) {
                    setIsAiSpeaking(false);
                }
            };

            source.start(startTime);

            nextStartTimeRef.current =
                startTime + audioBuffer.duration;

        } catch (error) {
            console.error("Audio playback error:", error);
        }
    };

    // Convert microphone audio to PCM 16-bit, 16 kHz
    const convertToPCM = (input, inputSampleRate) => {
        const targetSampleRate = 16000;
        const ratio = inputSampleRate / targetSampleRate;
        const outputLength = Math.floor(input.length / ratio);

        const pcm = new Int16Array(outputLength);

        for (let i = 0; i < outputLength; i++) {
            const position = Math.floor(i * ratio);
            const sample = Math.max(-1, Math.min(1, input[position]));

            pcm[i] = sample < 0
                ? sample * 32768
                : sample * 32767;
        }

        return pcm;
    };

    // Start microphone
    const startMicrophone = async () => {
        try {
            if (!sessionRef.current) {
                throw new Error("No active Gemini session.");
            }

            setCallStatus("Requesting microphone access...");

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            const audioContext = audioContextRef.current;

            if (!audioContext || audioContext.state === "closed") {
                stream.getTracks().forEach(track => track.stop());
                throw new Error("Audio system is not available.");
            }

            await audioContext.resume();

            const source = audioContext.createMediaStreamSource(stream);

            const processor = audioContext.createScriptProcessor(
                4096,
                1,
                1
            );

            processor.onaudioprocess = (event) => {
                if (!sessionRef.current) return;

                const input = event.inputBuffer.getChannelData(0);

                const pcm = convertToPCM(
                    input,
                    audioContext.sampleRate
                );

                const bytes = new Uint8Array(pcm.buffer);
                let binary = "";

                for (let i = 0; i < bytes.length; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }

                const base64Audio = btoa(binary);

                try {
                    sessionRef.current.sendRealtimeInput({
                        audio: {
                            data: base64Audio,
                            mimeType: "audio/pcm;rate=16000"
                        }
                    });
                } catch (error) {
                    console.error("Audio sending error:", error);
                }
            };

            source.connect(processor);
            processor.connect(audioContext.destination);

            micRef.current = {
                stream,
                source,
                processor
            };

            setIsMicActive(true);
            setCallStatus("Listening... Speak in English!");

        } catch (error) {
            console.error("Microphone error:", error);
            setCallStatus(error.message || "Microphone access failed.");
        }
    };

    // Stop microphone
    const stopMicrophone = () => {
        const mic = micRef.current;

        if (mic) {
            mic.processor.disconnect();
            mic.source.disconnect();

            mic.stream.getTracks().forEach(track => track.stop());

            micRef.current = null;

            if (sessionRef.current) {
                try {
                    sessionRef.current.sendRealtimeInput({
                        audioStreamEnd: true
                    });
                } catch (error) {
                    console.error("Audio stream ending error:", error);
                }
            }
        }

        setIsMicActive(false);
    };

    const toggleMicrophone = async () => {
        if (isMicActive) {
            stopMicrophone();
            setCallStatus("Microphone off.");
        } else {
            await startMicrophone();
        }
    };

    // Start Gemini Live call
    const startCall = async () => {
        try {
            setIsConnecting(true);
            setCallStatus("Calling " + selectedTutor.name + "...");
            setMessages([]);

            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;

            await audioContext.resume();

            nextStartTimeRef.current = audioContext.currentTime;

            // Start ringing while connecting
            startRingtone(audioContext);

            const storedUser = JSON.parse(
                localStorage.getItem("englishmate_user") || "{}"
            );

            if (!storedUser.token) {
                throw new Error("Please log in before starting a call.");
            }

            const response = await fetch(
                `${API_BASE_URL}/api/gemini/token?voiceName=${encodeURIComponent(selectedTutor.voiceName)}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${storedUser.token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const tokenData = await response.json();

            if (!response.ok) {
                throw new Error(
                    tokenData.error || "Unable to get Gemini token."
                );
            }

            if (!tokenData.token) {
                throw new Error("Gemini did not return a temporary token.");
            }

            const ai = new GoogleGenAI({
                apiKey: tokenData.token,
                httpOptions: {
                    apiVersion: "v1alpha"
                }
            });

            const session = await ai.live.connect({
                model: "gemini-4-live",

                config: {
                    responseModalities: ["AUDIO"],

                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: {
                                voiceName: selectedTutor.voiceName
                            }
                        }
                    },

                    inputAudioTranscription: {},
                    outputAudioTranscription: {}
                },

                callbacks: {
                    onopen: () => {
                        console.log("Gemini Live connected.");
                    },

                    onmessage: (message) => {
                        const content = message.serverContent;

                        if (!content) return;

                        if (content.inputTranscription?.text) {
                            addTranscript(
                                "user",
                                content.inputTranscription.text
                            );
                        }

                        if (content.outputTranscription?.text) {
                            addTranscript(
                                "ai",
                                content.outputTranscription.text
                            );
                        }

                        const parts = content.modelTurn?.parts || [];

                        parts.forEach(part => {
                            if (part.inlineData?.data) {
                                playAudioChunk(part.inlineData.data);
                            }
                        });
                    },

                    onerror: (error) => {
                        console.error("Gemini Live error:", error);
                        setCallStatus("Connection error.");
                    },

                    onclose: () => {
                        console.log("Gemini connection closed.");

                        stopRingtone();
                        stopMicrophone();

                        sessionRef.current = null;

                        setIsCalling(false);
                        setIsConnecting(false);
                        setIsMicActive(false);
                        setIsAiSpeaking(false);
                        setCallStatus("Call ended.");
                    }
                }
            });

            sessionRef.current = session;

            // Stop ringing when Gemini answers
            stopRingtone();

            setIsCalling(true);
            setCallStatus(selectedTutor.name + " is speaking...");

            session.sendRealtimeInput({
                text: `
You are ${selectedTutor.name}, a personal English teacher in EnglishMate.

Your personality: ${selectedTutor.personality}.
Your speaking accent: ${selectedTutor.accent} English.

Your role:
- Help the user improve their spoken English.
- Speak naturally, warmly and clearly.
- Adapt your vocabulary and grammar to the user's English level.
- Encourage the user without making them feel embarrassed.
- Correct mistakes gently and explain corrections simply.
- Ask one question at a time.
- Keep the conversation interactive.
- Stay in character as ${selectedTutor.name}.

IMPORTANT:
This is a real telephone-style conversation.
Start speaking immediately and sound as natural as possible.
Do not explain the instructions.

Start our conversation by saying:
"Hello! This is ${selectedTutor.name} from EnglishMate.
Can you hear me clearly? I'm so happy to talk with you today!"
`
            });

        } catch (error) {
            console.error("Unable to start Gemini Live:", error);

            stopRingtone();

            setCallStatus(error.message || "Unable to connect.");
            setIsCalling(false);

            if (sessionRef.current) {
                sessionRef.current.close();
                sessionRef.current = null;
            }

            if (audioContextRef.current) {
                await audioContextRef.current.close();
                audioContextRef.current = null;
            }

        } finally {
            setIsConnecting(false);
        }
    };

    // End call
    const endCall = async () => {
        stopRingtone();
        stopMicrophone();

        if (sessionRef.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }

        if (audioContextRef.current) {
            await audioContextRef.current.close();
            audioContextRef.current = null;
        }

        setIsCalling(false);
        setIsConnecting(false);
        setIsMicActive(false);
        setIsAiSpeaking(false);
        setCallStatus("Ready to practice with " + selectedTutor.name);
    };

    const goBack = async () => {
        if (isCalling || isConnecting) {
            await endCall();
        }

        navigate("/dashboard");
    };

    const callIsActive = isCalling || isConnecting;

    return (
        <div className="call-page">

            <button className="back-button" onClick={goBack}>
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            <div className="call-container">

                {!callIsActive && (
                    <>
                        <header className="call-header">
                            <span className="call-label">ENGLISHMATE EXPERIENCE</span>
                            <h1>Your personal English tutor</h1>
                            <p>
                                Choose your tutor and enjoy a real-time English conversation.
                            </p>
                        </header>

                        <section className="tutor-selection">
                            <div className="tutor-selection-heading">
                                <span className="call-label">MEET YOUR AI TEACHERS</span>
                                <h2>Who would you like to talk to?</h2>
                                <p>Choose the voice and personality that suit you.</p>
                            </div>

                            <div className="tutors-grid">
                                {tutors.map(tutor => (
                                    <button
                                        type="button"
                                        key={tutor.id}
                                        className={`tutor-card ${
                                            selectedTutor.id === tutor.id ? "selected" : ""
                                        }`}
                                        onClick={() => chooseTutor(tutor)}
                                    >
                                        {selectedTutor.id === tutor.id && (
                                            <span className="tutor-check">
                                                <Check size={16} />
                                            </span>
                                        )}

                                        <div className="tutor-image-container">
                                            <img
                                                src={tutor.image}
                                                alt={tutor.name}
                                                className="tutor-image"
                                            />
                                        </div>

                                        <h3>{tutor.name}</h3>
                                        <span className="tutor-personality">
                                            {tutor.personality}
                                        </span>
                                        <p>{tutor.description}</p>
                                        <span className="tutor-accent">
                                            {tutor.accent} accent
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section className="ready-call-card">
                            <div className="ready-tutor">
                                <img src={selectedTutor.image} alt={selectedTutor.name} />
                                <div>
                                    <span>YOUR SELECTED TEACHER</span>
                                    <h3>{selectedTutor.name}</h3>
                                    <p>{selectedTutor.personality}</p>
                                </div>
                            </div>

                            <button
                                className="start-call"
                                onClick={startCall}
                                disabled={isConnecting}
                            >
                                <PhoneCall size={20} />
                                Call {selectedTutor.name}
                            </button>
                        </section>
                    </>
                )}

                {callIsActive && (
                    <div className={`active-call-layout ${
                        showConversation ? "conversation-visible" : ""
                    }`}>

                        {showConversation && (
                            <section className="conversation-box">
                                <div className="conversation-header">
                                    <div className="conversation-icon">
                                        <MessageCircle size={20} />
                                    </div>

                                    <div>
                                        <h3>Conversation with {selectedTutor.name}</h3>
                                        <p>Your live conversation</p>
                                    </div>

                                    {isCalling && (
                                        <span className="conversation-live">
                                            <span></span>
                                            LIVE
                                        </span>
                                    )}
                                </div>

                                <div className="conversation-messages">
                                    {messages.length === 0 ? (
                                        <div className="empty-conversation">
                                            <MessageCircle size={34} />
                                            <h4>Your conversation starts here</h4>
                                            <p>
                                                Your messages with {selectedTutor.name}
                                                will appear here.
                                            </p>
                                        </div>
                                    ) : (
                                        messages.map((message, index) => (
                                            <div
                                                key={index}
                                                className={`message ${
                                                    message.role === "user"
                                                        ? "user-message"
                                                        : "ai-message"
                                                }`}
                                            >
                                                <span className="message-sender">
                                                    {message.role === "user"
                                                        ? "You"
                                                        : selectedTutor.name}
                                                </span>
                                                <p>{message.text}</p>
                                            </div>
                                        ))
                                    )}

                                    <div ref={messagesEndRef} />
                                </div>

                                <div className="conversation-footer">
                                    <span className={
                                              isMicActive ? "mic-status active" : "mic-status"
                                          }>
                                        <span></span>
                                        {isMicActive ? "Microphone active" : "Microphone inactive"}
                                    </span>
                                    <span>EnglishMate AI</span>
                                </div>
                            </section>
                        )}

                        <section className="premium-call-screen">

                            <div className="call-screen-top">
                                <span className="call-label">ENGLISHMATE AI CALL</span>
                                <span className="secure-call">
                                    <span></span>
                                    PRIVATE SESSION
                                </span>
                            </div>

                            <div className={`call-avatar-wrapper ${
                                isConnecting ? "connecting" : ""
                            } ${isAiSpeaking ? "speaking" : ""}`}>
                                <div className="call-avatar-ring ring-one"></div>
                                <div className="call-avatar-ring ring-two"></div>
                                <div className="call-avatar-ring ring-three"></div>

                                <div className="call-avatar">
                                    <img
                                        src={selectedTutor.image}
                                        alt={selectedTutor.name}
                                    />
                                </div>
                            </div>

                            <h2>{selectedTutor.name}</h2>
                            <span className="call-teacher-role">
                                Your AI English teacher
                            </span>

                            <div className="premium-call-status">
                                <span className={
                                          isConnecting ? "status-dot connecting-dot" : "status-dot"
                                      }></span>
                                {isConnecting
                                    ? `Calling ${selectedTutor.name}...`
                                    : isAiSpeaking
                                        ? `${selectedTutor.name} is speaking`
                                        : isMicActive
                                            ? "Listening to you..."
                                            : callStatus}
                            </div>

                            <div className={`premium-audio-wave ${
                                isAiSpeaking ? "active" : ""
                            }`}>
                                {[...Array(9)].map((_, index) => (
                                    <span key={index}></span>
                                ))}
                            </div>

                            <div className="premium-call-controls">
                                {isCalling && (
                                    <>
                                        <button
                                            className={`premium-control mic-control ${
                                                !isMicActive ? "muted" : ""
                                            }`}
                                            onClick={toggleMicrophone}
                                            title={isMicActive ? "Mute microphone" : "Activate microphone"}
                                        >
                                            {isMicActive
                                                ? <Mic size={23} />
                                                : <MicOff size={23} />
                                            }
                                        </button>

                                        <button
                                            className="premium-control end-control"
                                            onClick={endCall}
                                            title="End call"
                                        >
                                            <Phone size={23} />
                                        </button>

                                        <button
                                            className={`premium-control conversation-control ${
                                                showConversation ? "selected" : ""
                                            }`}
                                            onClick={() => setShowConversation(previous => !previous)}
                                            title="Show or hide conversation"
                                        >
                                            <MessageCircle size={22} />
                                        </button>
                                    </>
                                )}
                            </div>

                            <p className="call-screen-hint">
                                {isConnecting
                                    ? "Please wait while we connect your call."
                                    : "Speak naturally. Your English journey starts here."}
                            </p>

                        </section>
                    </div>
                )}

                <footer className="call-footer">
                    Practice speaking. Improve your confidence. Learn every day.
                </footer>

            </div>
        </div>
    );
}

export default CallMode;