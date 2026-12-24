
import { useState, useEffect } from 'react';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import './Chat.css';

function Chat() {

    // Les sujets proposés pour commencer un parcours d'apprentissage
    const suggestedTopics = [
        {
            title: 'Party & Socializing',
            prompt: 'I want to practice English through a party and socializing scenario. Act as my English tutor. Imagine we are at a party. Help me introduce myself, meet new people, make small talk and keep conversations going. Ask me one question at a time, wait for my answer, correct my mistakes gently and explain useful expressions. Start by welcoming me to the party.'
        },
        {
            title: 'Travel Planning',
            prompt: 'I want to practice English through a travel planning scenario. Act as my English tutor and travel conversation partner. Guide me step by step through planning a trip, choosing a destination, booking flights and hotels, asking for directions and discussing activities. Ask one question at a time, wait for my answer, correct my English gently and explain useful vocabulary. Start by asking me where I would like to travel.'
        },
        {
            title: 'At the Restaurant',
            prompt: 'I want to practice English in a restaurant scenario. Act as a waiter and help me learn how to book a table, order food, ask about a menu and pay the bill. Ask one question at a time, wait for my answer and correct my mistakes gently. Start by welcoming me to the restaurant.'
        },
        {
            title: 'Job Interview',
            prompt: 'I want to practice English for a job interview. Act as an interviewer and ask me realistic interview questions one at a time. Wait for my answers, correct my grammar and vocabulary, and suggest more professional expressions. Start by greeting me and asking me to introduce myself.'
        },
        {
            title: 'Shopping',
            prompt: 'I want to practice English through a shopping scenario. Act as a shop assistant and help me ask about prices, sizes, colors, products and payment. Ask one question at a time, wait for my answer and correct my mistakes gently. Start by greeting me in your shop.'
        },
        {
            title: 'Daily Conversations',
            prompt: 'I want to improve my everyday English conversation skills. Act as my friendly English tutor. Talk with me about daily life, hobbies, studies, family and everyday situations. Ask one question at a time, wait for my answer, correct my mistakes gently and suggest more natural expressions. Start by asking me how my day is going.'
        }
    ];

    // Stocker les messages de la conversation
    const [messages, setMessages] = useState(() => {
        const savedMessages = localStorage.getItem('englishmate-chat-history');
        return savedMessages ? JSON.parse(savedMessages) : [];
    });

    // Indiquer si Gemini est en train de répondre
    const [isLoading, setIsLoading] = useState(false);
    // Gérer le panneau de correction et de traduction
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [panelMode, setPanelMode] = useState(null);

// Stocker le statut de correction de chaque message
    const [correctionStatuses, setCorrectionStatuses] = useState({});
    // Stocker le résultat de la correction
    const [correctionResult, setCorrectionResult] = useState(null);

// Indiquer si Gemini analyse le message
    const [isCorrecting, setIsCorrecting] = useState(false);

// Stocker les éventuelles erreurs de correction
    const [correctionError, setCorrectionError] = useState('');
    // Stocker le résultat de la traduction
    const [translationResult, setTranslationResult] = useState(null);

// Indiquer si Gemini est en train de traduire
    const [isTranslating, setIsTranslating] = useState(false);

// Stocker les éventuelles erreurs de traduction
    const [translationError, setTranslationError] = useState('');
    // Ouvrir le panneau de correction ou de traduction
    // Ouvrir le panneau de correction ou de traduction
    const handleOpenPanel = async (message, mode) => {

        setSelectedMessage(message);
        setPanelMode(mode);

        setCorrectionResult(null);
        setCorrectionError('');
        setTranslationResult(null);
        setTranslationError('');

        // Si l'utilisateur demande une traduction
        if (mode === 'translation') {

            setIsTranslating(true);

            try {

                // Récupérer la langue native de l'utilisateur
                const savedUser = localStorage.getItem('englishmate_user');

                if (!savedUser) {
                    throw new Error('User information not found.');
                }

                const user = JSON.parse(savedUser);
                const targetLanguage = user.nativeLanguage;

                if (!targetLanguage) {
                    throw new Error('Native language not found.');
                }

                // Envoyer le message et la langue cible au backend
                const response = await fetch(
                    'http://localhost:8080/englishmate-backend-1.0-SNAPSHOT/api/chat/translation',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            message: message.text,
                            targetLanguage: targetLanguage
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error('Server error: ' + response.status);
                }

                const result = await response.text();

                setTranslationResult(result);

            } catch (error) {

                console.error('Translation error:', error);

                setTranslationError(
                    'Unable to translate this message. Please try again.'
                );

            } finally {

                setIsTranslating(false);

            }

            return;
        }

// Si l'utilisateur demande une correction
        if (mode !== 'correction') return;

        setIsCorrecting(true);

        try {

            const response = await fetch(
                'http://localhost:8080/englishmate-backend-1.0-SNAPSHOT/api/chat/correction',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        message: message.text
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Server error: ' + response.status);
            }

            const responseText = await response.text();

            const result = JSON.parse(responseText);

            // Vérifier la structure de la réponse
            if (typeof result.hasErrors !== 'boolean'
                || typeof result.corrected !== 'string') {
                throw new Error('Invalid correction response.');
            }

            setCorrectionResult(result);

            // Mettre à jour le statut du bouton
            setCorrectionStatuses(previous => ({
                ...previous,
                [message.id]: result.hasErrors
                    ? 'needs-correction'
                    : 'correct'
            }));

        } catch (error) {

            console.error('Correction error:', error);

            setCorrectionError(
                'Unable to analyze this message. Please try again.'
            );

        } finally {

            setIsCorrecting(false);

        }
    };
    // Fermer le panneau latéral
    const handleClosePanel = () => {
        setSelectedMessage(null);
        setPanelMode(null);
    };
    // Copier le texte traduit
    const handleCopyTranslation = async () => {

        if (!translationResult) return;

        try {
            await navigator.clipboard.writeText(translationResult);
            alert('Translation copied successfully!');

        } catch (error) {
            console.error('Copy error:', error);
            alert('Unable to copy the translation.');
        }
    };
    // Sauvegarder automatiquement les messages
    useEffect(() => {
        localStorage.setItem(
            'englishmate-chat-history',
            JSON.stringify(messages)
        );
    }, [messages]);

    // Commencer une nouvelle conversation
    const handleNewChat = () => {

        if (isLoading) return;
        if (messages.length === 0) return;

        let archivedConversations = [];

        try {
            archivedConversations = JSON.parse(
                localStorage.getItem('englishmate-chat-archives') || '[]'
            );

            if (!Array.isArray(archivedConversations)) {
                archivedConversations = [];
            }

        } catch (error) {
            archivedConversations = [];
        }

        const archivedConversation = {
            id: Date.now(),
            createdAt: new Date().toISOString(),
            messages: messages
        };

        localStorage.setItem(
            'englishmate-chat-archives',
            JSON.stringify([
                ...archivedConversations,
                archivedConversation
            ])
        );

        setMessages([]);
    };

    // Envoyer un message à Gemini
    const handleSendMessage = async (
        text,
        displayText = text,
        isNewConversation = false
    ) => {

        if (isLoading || !text.trim()) return;

        const userMessage = {
            id: Date.now(),
            sender: 'user',
            text: displayText
        };

        setMessages(previousMessages => [
            ...previousMessages,
            userMessage
        ]);

        setIsLoading(true);

        try {

            const response = await fetch(
                'http://localhost:8080/englishmate-backend-1.0-SNAPSHOT/api/chat',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        message: text,
                        history: isNewConversation ? [] : messages
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Server error: ' + response.status);
            }

            const answer = await response.text();

            const aiMessage = {
                id: Date.now() + 1,
                sender: 'ai',
                text: answer
            };

            setMessages(previousMessages => [
                ...previousMessages,
                aiMessage
            ]);

        } catch (error) {

            console.error('Chat error:', error);

            let errorMessage;

            if (error instanceof TypeError) {
                errorMessage = 'Unable to connect to the server. Please check your connection.';
            } else if (error.message.includes('Server error:')) {

                const status = error.message.split(': ')[1];

                if (status === '404') {
                    errorMessage = 'Chat service not found. Please try again later.';
                } else if (status === '500') {
                    errorMessage = 'The server encountered an error. Please try again later.';
                } else {
                    errorMessage = 'The server returned an error. Please try again.';
                }

            } else {
                errorMessage = 'Something went wrong. Please try again.';
            }

            setMessages(previousMessages => [
                ...previousMessages,
                {
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: errorMessage
                }
            ]);

        } finally {
            setIsLoading(false);
        }
    };

    // Démarrer un parcours à partir du sujet choisi
    // Démarrer ou changer de parcours d'apprentissage
    const handleStartTopic = (topic) => {

        // Ne pas changer de thème pendant une réponse de Gemini
        if (isLoading) return;

        // Archiver la conversation actuelle si elle contient des messages
        if (messages.length > 0) {

            let archivedConversations = [];

            try {
                archivedConversations = JSON.parse(
                    localStorage.getItem('englishmate-chat-archives') || '[]'
                );

                if (!Array.isArray(archivedConversations)) {
                    archivedConversations = [];
                }

            } catch (error) {
                archivedConversations = [];
            }

            const archivedConversation = {
                id: Date.now(),
                createdAt: new Date().toISOString(),
                messages: messages
            };

            localStorage.setItem(
                'englishmate-chat-archives',
                JSON.stringify([
                    ...archivedConversations,
                    archivedConversation
                ])
            );
        }

        // Vider l'ancienne conversation
        setMessages([]);

        // Commencer le nouveau parcours sans ancien historique
        handleSendMessage(
            topic.prompt,
            `I want to practice: ${topic.title}`,
            true
        );
    };


    return (
        <div className={`chat-container ${panelMode ? 'panel-open' : ''}`}>

            {/* Zone principale du chat */}
            <div className="chat-main">

                <div className="chat-header">

                    <div>
                        <h2>EnglishMate AI</h2>
                        <p>Your English partner</p>
                    </div>

                    <button
                        className="new-chat-button"
                        onClick={handleNewChat}
                        disabled={isLoading}
                        type="button"
                    >
                        + New Chat
                    </button>

                </div>

                <MessageList
                    messages={messages}
                    onOpenPanel={handleOpenPanel}
                    correctionStatuses={correctionStatuses}
                    suggestedTopics={suggestedTopics}
                    onStartTopic={handleStartTopic}
                    isLoading={isLoading}
                />

                {isLoading && (
                    <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                )}

                <ChatInput
                    onSendMessage={handleSendMessage}
                    isLoading={isLoading}
                />

            </div>

            {/* Panneau latéral */}
            {panelMode && selectedMessage && (
                <div className="learning-panel">

                    <div className="learning-panel-header">

                        <h3>
                            {panelMode === 'correction'
                                ? 'English Correction'
                                : 'Translation'}
                        </h3>

                        <button
                            type="button"
                            className="close-panel-button"
                            onClick={handleClosePanel}
                        >
                            ×
                        </button>

                    </div>

                    <div className="learning-panel-content">

                        <div className="panel-original-message">

                            <h4>Your message</h4>

                            <p>{selectedMessage.text}</p>

                        </div>


                        <div className="panel-result">

                            {panelMode === 'correction' ? (

                                <>
                                    {isCorrecting ? (

                                        <p>Analyzing your sentence...</p>

                                    ) : correctionError ? (

                                        <p>{correctionError}</p>

                                    ) : correctionResult ? (

                                        <>

                                            {correctionResult.hasErrors ? (
                                                <h4>Corrections</h4>
                                            ) : (
                                                <h4>Your sentence is correct!</h4>
                                            )}

                                            <div className="correction-section">
                                                <strong>Corrected sentence</strong>
                                                <p>{correctionResult.corrected}</p>
                                            </div>

                                            {correctionResult.explanations?.length > 0 && (
                                                <div className="correction-section">
                                                    <strong>Why?</strong>

                                                    <ul>
                                                        {correctionResult.explanations.map(
                                                            (explanation, index) => (
                                                                <li key={index}>
                                                                    {explanation}
                                                                </li>
                                                            )
                                                        )}
                                                    </ul>
                                                </div>
                                            )}

                                            {correctionResult.suggestion && (
                                                <div className="correction-section">
                                                    <strong>More natural expression</strong>
                                                    <p>{correctionResult.suggestion}</p>
                                                </div>
                                            )}

                                        </>

                                    ) : (

                                        <p>Click Check correction to analyze your sentence.</p>

                                    )}

                                </>

                            ) : (

                                <>
                                    {isTranslating ? (

                                        <p>Translating your message...</p>

                                    ) : translationError ? (

                                        <p>{translationError}</p>

                                    ) : translationResult ? (

                                        <div className="translation-section">

                                            <strong>Translation</strong>

                                            <p>{translationResult}</p>

                                            <button
                                                type="button"
                                                className="copy-translation-button"
                                                onClick={handleCopyTranslation}
                                            >
                                                Copy translation
                                            </button>

                                        </div>

                                    ) : (

                                        <p>Click Translate to translate your message.</p>

                                    )}
                                </>

                            )}

                        </div>


                    </div>

                </div>
            )}

        </div>
    );

}

export default Chat;
