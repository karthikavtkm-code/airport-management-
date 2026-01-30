import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { MessageCircle, X, Send, Minus, Bot, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import './Chatbot.css';

const Chatbot = () => {
    const { user } = useAuth();
    const { subscribe } = useSocket();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Initial greeting based on role
    useEffect(() => {
        if (user && messages.length === 0) {
            const roleName = user.role || 'Passenger';
            const welcomeMsg = {
                id: 'welcome',
                text: `✈️ **Hello ${user.username}!**\n\nI'm your **Airport Smart Assistant**. I can help you with flights, lounges, and ground transport today.`,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                options: {
                    buttons: [
                        { label: "✈️ Book Flight", value: "book flight" },
                        { label: "🛋️ Book Lounge", value: "book lounge" },
                        { label: "🚗 Book Transport", value: "book transport" }
                    ],
                    quickReplies: [
                        { label: "📄 My Bookings", value: "show my bookings" },
                        { label: "❓ Help", value: "help" }
                    ]
                }
            };
            setMessages([welcomeMsg]);
        }
    }, [user, messages.length]);

    // Listen for Real-Time Booking Updates
    useEffect(() => {
        if (!subscribe) return;

        const handleBookingUpdate = (data) => {
            const notificationMsg = {
                id: Date.now(),
                text: data.message,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isNotification: true,
                type: data.success ? 'success' : 'error'
            };

            setMessages(prev => [...prev, notificationMsg]);
            if (!isOpen) setIsOpen(true);

            if (data.success && data.booking?.redirectUrl) {
                setTimeout(() => {
                    setIsOpen(false);
                    navigate(data.booking.redirectUrl);
                }, 4000);
            }
        };

        const cleanup = subscribe('user_booking_update', handleBookingUpdate);
        return () => cleanup && cleanup();
    }, [subscribe, isOpen, navigate]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const sendMessage = async (messageText) => {
        if (!messageText.trim() || loading) return;

        setMessages(prev => [...prev, {
            sender: 'user',
            text: messageText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setInput('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ message: messageText })
            });

            const data = await response.json();

            setMessages(prev => [...prev, {
                sender: 'bot',
                text: data.response,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                options: {
                    buttons: data.buttons || null,
                    quickReplies: data.quickReplies || null
                }
            }]);

        } catch (error) {
            setMessages(prev => [...prev, {
                sender: 'bot',
                text: "❌ Service unavailable. Check connection.",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = (actionType, value) => {
        if (actionType === 'navigate') {
            setIsOpen(false);
            navigate(value);
        } else {
            sendMessage(value || actionType);
        }
    };

    if (!user) return null;

    return (
        <div className="chatbot-container">
            {isOpen && (
                <div className="chatbot-window">
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <div className="bot-avatar-circle">
                                <Bot size={24} />
                            </div>
                            <div>
                                <h3>Smart Assistant</h3>
                                <div className="chatbot-status">Online</div>
                            </div>
                        </div>
                        <div className="chatbot-actions">
                            <button onClick={() => setIsOpen(false)} title="Close">
                                <Minus size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message ${msg.sender} ${msg.isNotification ? 'notification' : ''} ${msg.type || ''}`}>
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                                <span className="message-time">{msg.timestamp}</span>

                                {msg.options?.buttons && (
                                    <div className="chatbot-buttons">
                                        {msg.options.buttons.map((btn, i) => (
                                            <button key={i} className="chatbot-action-btn" onClick={() => handleAction(btn.action, btn.value || btn.data)} disabled={loading}>
                                                {btn.label}
                                                <ChevronRight size={18} />
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {msg.options?.quickReplies && (
                                    <div className="chatbot-quick-replies">
                                        {msg.options.quickReplies.map((reply, i) => (
                                            <button key={i} className="chatbot-quick-reply" onClick={() => handleAction('send_message', reply.value)} disabled={loading}>
                                                {reply.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {loading && (
                            <div className="typing-indicator">
                                <div className="dot"></div>
                                <div className="dot"></div>
                                <div className="dot"></div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chatbot-input-area" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                        />
                        <button type="submit" className="chatbot-send-btn" disabled={loading || !input.trim()}>
                            <Send size={20} />
                        </button>
                    </form>
                </div>
            )}

            {!isOpen && (
                <button className="chatbot-toggle" onClick={() => setIsOpen(true)}>
                    <MessageCircle size={32} />
                </button>
            )}
        </div>
    );
};

export default Chatbot;
