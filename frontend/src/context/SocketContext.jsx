import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useNotification } from './NotificationContext';

const SocketContext = createContext();

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    const { info, success, warning } = useNotification();

    useEffect(() => {
        const newSocket = io('http://localhost:5000', {
            transports: ['websocket'],
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });

        newSocket.on('connect', () => {
            console.log('[Socket] Connected:', newSocket.id);
            setConnected(true);
            setSocket(newSocket);
        });

        newSocket.on('disconnect', () => {
            console.log('[Socket] Disconnected');
            setConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('[Socket] Connection Error:', err.message);
        });

        // Global Alert Listener
        newSocket.on('system_alert', (data) => {
            warning(`[SYSTEM ALERT] ${data.message}`);
        });

        return () => {
            if (newSocket) {
                newSocket.disconnect();
            }
        };
    }, []);

    const subscribe = useCallback((event, callback) => {
        if (!socket) return;
        socket.on(event, callback);
        return () => socket.off(event, callback);
    }, [socket]);

    const emit = useCallback((event, data) => {
        if (!socket) return;
        socket.emit(event, data);
    }, [socket]);

    return (
        <SocketContext.Provider value={{ socket, connected, subscribe, emit }}>
            {children}
            {/* Live Status Indicator for Admin/Control View */}
            <div className={`live-connection-badge ${connected ? 'stable' : 'error'}`}>
                <div className="connection-dot"></div>
                <span>{connected ? 'REAL-TIME SYNC ACTIVE' : 'RECONNECTING...'}</span>
            </div>

            <style>{`
                .live-connection-badge {
                    position: fixed;
                    bottom: 2rem;
                    right: 2rem;
                    padding: 8px 16px;
                    border-radius: 999px;
                    background: rgba(15, 23, 42, 0.9);
                    backdrop-filter: blur(8px);
                    color: white;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    z-index: 9998;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                    border: 1px solid rgba(255,255,255,0.1);
                    transition: all 0.3s;
                }
                .connection-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                }
                .stable .connection-dot {
                    background: #10b981;
                    box-shadow: 0 0 10px #10b981;
                    animation: pulse-green 2s infinite;
                }
                .error .connection-dot {
                    background: #ef4444;
                    box-shadow: 0 0 10px #ef4444;
                    animation: pulse-red 1s infinite;
                }
                @keyframes pulse-green {
                    0% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.5); opacity: 0.5; }
                    100% { transform: scale(1); opacity: 1; }
                }
                @keyframes pulse-red {
                    0% { opacity: 1; }
                    50% { opacity: 0.3; }
                    100% { opacity: 1; }
                }
            `}</style>
        </SocketContext.Provider>
    );
};
