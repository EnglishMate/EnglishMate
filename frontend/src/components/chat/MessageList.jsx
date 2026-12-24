
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function MessageList({
                         messages,
                         onOpenPanel,
                         correctionStatuses = {},
                         suggestedTopics = [],
                         onStartTopic,
                         isLoading
                     }) {

    // Référence vers le dernier élément de la conversation
    const bottomRef = useRef(null);

    // Déplacer automatiquement le chat vers le dernier message
    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: 'smooth'
        });
    }, [messages]);

    return (
        <div className="message-list">

            {messages.length === 0 ? (
                <div className="chat-welcome">
                    <h3>Welcome to EnglishMate!</h3>
                    <p>Start a conversation and practice your English.</p>
                </div>
            ) : (

                messages.map((message) => (
                    <div
                        key={message.id}
                        className={`message-wrapper ${message.sender}`}
                    >

                        <div className={`message ${message.sender}`}>
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {message.text}
                            </ReactMarkdown>
                        </div>

                        {message.sender === 'user' && (
                            <div className="message-actions">

                                <button
                                    type="button"
                                    className={`correction-button ${
                                        correctionStatuses[message.id] === 'correct'
                                            ? 'is-correct'
                                            : correctionStatuses[message.id] === 'needs-correction'
                                                ? 'needs-correction'
                                                : ''
                                    }`}
                                    onClick={() => onOpenPanel(message, 'correction')}
                                >
                                    {correctionStatuses[message.id] === 'correct'
                                        ? '✓ Correct'
                                        : correctionStatuses[message.id] === 'needs-correction'
                                            ? 'Correction needed'
                                            : 'Check correction'}
                                </button>

                                <button
                                    type="button"
                                    className="translation-button"
                                    onClick={() => onOpenPanel(message, 'translation')}
                                >
                                    Translate
                                </button>

                            </div>
                        )}

                    </div>
                ))

            )}
            {/* Sujets proposés dans le fil de conversation */}
            <div className="suggested-topics">

                <h4>Suggested Topics</h4>

                <div className="topics-list">

                    {suggestedTopics.map((topic) => (
                        <button
                            key={topic.title}
                            type="button"
                            className="topic-button"
                            onClick={() => onStartTopic(topic)}
                            disabled={isLoading}
                        >
                            {topic.title}
                        </button>
                    ))}

                </div>

            </div>
            {/* Élément invisible pour atteindre le bas de la conversation */}
            <div ref={bottomRef}></div>

        </div>
    );
}

export default MessageList;
