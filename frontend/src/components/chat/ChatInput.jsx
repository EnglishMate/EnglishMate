
import { useState } from 'react';

function ChatInput({ onSendMessage, isLoading }) {

    // Stocker le texte saisi par l'utilisateur
    const [input, setInput] = useState('');

    // Gérer l'envoi du message
    const handleSubmit = (e) => {
        e.preventDefault();

        // Empêcher l'envoi si le message est vide ou si Gemini répond
        if (input.trim() === '' || isLoading) return;

        // Envoyer le message au composant parent
        onSendMessage(input.trim());

        // Vider le champ après l'envoi
        setInput('');
    };

    return (
        <form className="chat-input-container" onSubmit={handleSubmit}>

            <input
                type="text"
                placeholder="Write your message in English..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
            />

            <button type="submit" disabled={isLoading || input.trim() === ''}>
                {isLoading ? 'Sending...' : 'Send'}
            </button>

        </form>
    );
}

export default ChatInput;
