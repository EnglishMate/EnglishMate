
import { useState, useRef, useEffect } from 'react';
import API_BASE_URL from '../../api';

function ChatInput({ onSendMessage, isLoading }) {

    // Stocker le texte saisi par l'utilisateur
    const [input, setInput] = useState('');

    // Gérer l'enregistrement audio
    const [isRecording, setIsRecording] = useState(false);

    // Gérer la transcription envoyée à Groq
    const [isTranscribing, setIsTranscribing] = useState(false);

    // Conserver les informations de l'enregistrement
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const streamRef = useRef(null);

    // Référence au champ de saisie
    const inputRef = useRef(null);

    // Adapter automatiquement la hauteur du champ selon le texte
    useEffect(() => {
        const textarea = inputRef.current;

        if (textarea) {
            textarea.style.height = 'auto';

            const maxHeight = 120;

            textarea.style.height =
                Math.min(textarea.scrollHeight, maxHeight) + 'px';

            textarea.style.overflowY =
                textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
        }
    }, [input]);

    // Faire défiler le champ vers la fin du texte
    const scrollInputToEnd = () => {
        requestAnimationFrame(() => {
            if (inputRef.current) {
                inputRef.current.scrollTop =
                    inputRef.current.scrollHeight;
            }
        });
    };

    // Gérer l'envoi du message à Gemini
    const handleSubmit = (e) => {
        e.preventDefault();

        // Empêcher l'envoi si le message est vide ou si Gemini répond
        if (input.trim() === '' || isLoading || isTranscribing) return;

        // Envoyer le message au composant parent
        onSendMessage(input.trim());

        // Vider le champ après l'envoi
        setInput('');
    };

    // Démarrer ou arrêter l'enregistrement
    const handleMicrophone = async () => {

        // Arrêter l'enregistrement si le microphone est déjà actif
        if (isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            return;
        }

        try {
            // Demander l'autorisation d'utiliser le microphone
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            streamRef.current = stream;

            // Choisir un format audio compatible avec le navigateur
            let options = {};

            if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                options.mimeType = 'audio/webm;codecs=opus';
            } else if (MediaRecorder.isTypeSupported('audio/webm')) {
                options.mimeType = 'audio/webm';
            }

            // Créer l'enregistreur audio
            const mediaRecorder = new MediaRecorder(stream, options);

            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            // Récupérer les morceaux audio pendant l'enregistrement
            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            // Envoyer l'audio au backend après l'arrêt
            mediaRecorder.onstop = async () => {

                const audioBlob = new Blob(audioChunksRef.current, {
                    type: mediaRecorder.mimeType || 'audio/webm'
                });

                // Libérer le microphone
                stream.getTracks().forEach(track => track.stop());
                streamRef.current = null;

                if (audioBlob.size === 0) {
                    alert('No audio was recorded.');
                    return;
                }

                try {
                    setIsTranscribing(true);

                    // Envoyer l'audio au backend Render
                    const response = await fetch(
                        `${API_BASE_URL}/api/transcribe`,
                        {
                            method: 'POST',
                            headers: {
                                'Content-Type': audioBlob.type || 'audio/webm'
                            },
                            body: audioBlob
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.error || 'Transcription failed.');
                    }

                    // Afficher la transcription dans le champ de saisie
                    setInput(previousInput =>
                        previousInput
                            ? previousInput + ' ' + data.text
                            : data.text
                    );

                    // Faire défiler automatiquement vers la fin
                    scrollInputToEnd();

                } catch (error) {
                    console.error('Transcription error:', error);
                    alert('Unable to transcribe audio: ' + error.message);

                } finally {
                    setIsTranscribing(false);
                }
            };

            // Commencer l'enregistrement
            mediaRecorder.start();
            setIsRecording(true);

        } catch (error) {
            console.error('Microphone error:', error);
            alert('Unable to access the microphone. Please check your browser permissions.');
        }
    };

    return (
        <form className="chat-input-container" onSubmit={handleSubmit}>

            <textarea
                ref={inputRef}
                rows={1}
                placeholder={
                    isTranscribing
                        ? 'Transcribing audio...'
                        : 'Write your message in English...'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading || isTranscribing}
            />

            <button
                type="button"
                className={`mic-button ${isRecording ? 'recording' : ''}`}
                onClick={handleMicrophone}
                disabled={isLoading || isTranscribing}
            >
                {isTranscribing ? (
                    '...'
                ) : isRecording ? (
                    '■'
                ) : (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="23"
                        height="23"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <rect x="9" y="2" width="6" height="12" rx="3" />
                        <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                        <line x1="12" y1="19" x2="12" y2="22" />
                        <line x1="8" y1="22" x2="16" y2="22" />
                    </svg>
                )}
            </button>

            {isRecording && (
                <span className="recording-indicator">
                    <span className="recording-dot"></span>
                    Recording...
                </span>
            )}

            <button
                type="submit"
                disabled={isLoading || isTranscribing || input.trim() === ''}
            >
                {isLoading ? 'Sending...' : 'Send'}
            </button>

        </form>
    );
}

export default ChatInput;
