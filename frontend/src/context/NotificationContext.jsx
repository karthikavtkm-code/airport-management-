import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X, Bell } from 'lucide-react';

const NotificationContext = createContext();

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const showNotification = useCallback((message, type = 'info', duration = 4000) => {
        const id = Math.random().toString(36).substring(2, 9);
        setNotifications(prev => [...prev, { id, message, type, duration }]);

        if (duration !== Infinity) {
            setTimeout(() => {
                removeNotification(id);
            }, duration);
        }
        return id;
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const contextValue = useMemo(() => ({
        showNotification,
        removeNotification,
        success: (msg, dur) => showNotification(msg, 'success', dur),
        error: (msg, dur) => showNotification(msg, 'error', dur),
        info: (msg, dur) => showNotification(msg, 'info', dur),
        warning: (msg, dur) => showNotification(msg, 'warning', dur),
    }), [showNotification, removeNotification]);

    return (
        <NotificationContext.Provider value={contextValue}>
            {children}
            <div className="notification-container">
                <AnimatePresence>
                    {notifications.map((n) => (
                        <motion.div
                            key={n.id}
                            initial={{ opacity: 0, x: 50, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 20, scale: 0.95 }}
                            className={`notification-item ${n.type}`}
                        >
                            <div className="notification-icon">
                                {n.type === 'success' && <CheckCircle size={18} />}
                                {n.type === 'error' && <AlertCircle size={18} />}
                                {n.type === 'warning' && <AlertCircle size={18} />}
                                {n.type === 'info' && <Info size={18} />}
                            </div>
                            <div className="notification-content">
                                {n.message}
                            </div>
                            <button className="notification-close" onClick={() => removeNotification(n.id)}>
                                <X size={14} />
                            </button>
                            <div className="notification-progress">
                                <motion.div
                                    className="progress-bar"
                                    initial={{ width: '100%' }}
                                    animate={{ width: 0 }}
                                    transition={{ duration: n.duration / 1000, ease: 'linear' }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <style>{`
                .notification-container {
                    position: fixed;
                    top: 2rem;
                    right: 2rem;
                    z-index: 10000;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    pointer-events: none;
                }

                .notification-item {
                    pointer-events: auto;
                    min-width: 300px;
                    max-width: 450px;
                    background: white;
                    border-radius: 12px;
                    padding: 1rem 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                    border: 1px solid var(--border-light);
                    position: relative;
                    overflow: hidden;
                }

                .notification-item.success { border-left: 4px solid var(--success); }
                .notification-item.error { border-left: 4px solid var(--danger); }
                .notification-item.warning { border-left: 4px solid var(--warning); }
                .notification-item.info { border-left: 4px solid var(--info); }

                .notification-icon {
                    flex-shrink: 0;
                }
                .success .notification-icon { color: var(--success); }
                .error .notification-icon { color: var(--danger); }
                .warning .notification-icon { color: var(--warning); }
                .info .notification-icon { color: var(--info); }

                .notification-content {
                    flex: 1;
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: var(--text-main);
                }

                .notification-close {
                    background: none;
                    border: none;
                    color: var(--text-muted);
                    cursor: pointer;
                    padding: 4px;
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }

                .notification-close:hover {
                    background: #f1f5f9;
                    color: var(--text-main);
                }

                .notification-progress {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 3px;
                    background: rgba(0, 0, 0, 0.05);
                }

                .progress-bar {
                    height: 100%;
                }
                .success .progress-bar { background: var(--success); }
                .error .progress-bar { background: var(--danger); }
                .warning .progress-bar { background: var(--warning); }
                .info .progress-bar { background: var(--info); }

                @media (max-width: 640px) {
                    .notification-container {
                        top: auto;
                        bottom: 2rem;
                        right: 1rem;
                        left: 1rem;
                    }
                    .notification-item {
                        min-width: 0;
                        width: 100%;
                    }
                }
            `}</style>
        </NotificationContext.Provider>
    );
};
