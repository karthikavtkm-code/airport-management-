import React, { useState, useEffect, useCallback } from 'react';
import { Plane, Clock, AlertCircle, CheckCircle, XCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import './FlightDisplayBoard.css';

const FlightDisplayBoard = ({
    type = 'departures',
    terminal,
    gate,
    limit = 20,
    showOverlayAds = false,
    enableAds = false,
    hideFooter = false,
    hideHeader = false
}) => {
    const [flights, setFlights] = useState([]);
    const [ads, setAds] = useState([]);
    const [currentAdIndex, setCurrentAdIndex] = useState(0);
    const [showAd, setShowAd] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(new Date());
    const { subscribe } = useSocket();

    // Fetch flight streaming data
    const fetchFlights = useCallback(async () => {
        try {
            let url = 'http://localhost:5000/api/stream/live';
            const params = new URLSearchParams();

            if (type) params.append('type', type);
            if (limit) params.append('limit', limit);
            if (terminal) url = `http://localhost:5000/api/stream/terminal/${terminal}`;
            if (gate) url = `http://localhost:5000/api/stream/gate/${gate}`;

            const queryString = params.toString();
            const fullUrl = queryString ? `${url}?${queryString}` : url;

            const response = await axios.get(fullUrl);

            if (response.data.success) {
                const data = response.data.flights || [];
                setFlights(data);
                setLastUpdate(new Date());
                setError(null);

                // Cache for fallback
                localStorage.setItem(`cached_flights_${type}_${terminal || 'all'}`, JSON.stringify(data));
            }
        } catch (err) {
            console.error('[Flight Stream Error]', err);
            setError('System temporarily offline. Viewing cached data.');

            // Load from cache
            const cached = localStorage.getItem(`cached_flights_${type}_${terminal || 'all'}`);
            if (cached) {
                setFlights(JSON.parse(cached));
            }
        } finally {
            setLoading(false);
        }
    }, [type, terminal, gate, limit]);

    // Fetch advertisements
    const fetchAds = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (terminal) params.append('terminal', terminal);
            if (gate) params.append('gate', gate);

            const response = await axios.get(`http://localhost:5000/api/stream/ads?${params.toString()}`);

            if (response.data.success && response.data.ads.length > 0) {
                setAds(response.data.ads);
            }
        } catch (err) {
            console.error('[Ads Fetch Error]', err);
            // Silently fail - ads are not critical
        }
    }, [terminal, gate]);

    // Initial data fetch
    useEffect(() => {
        fetchFlights();
        if (enableAds) {
            fetchAds();
        }
    }, [fetchFlights, fetchAds, enableAds]);

    // Auto-refresh flight data every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchFlights();
        }, 30000); // 30 seconds

        return () => clearInterval(interval);
    }, [fetchFlights]);

    // Ad rotation logic (show ad every 2 minutes)
    useEffect(() => {
        if (ads.length === 0) return;

        const showNextAd = () => {
            setShowAd(true);
            const ad = ads[currentAdIndex];
            const duration = (ad?.duration || 10) * 1000;

            setTimeout(() => {
                setShowAd(false);
            }, duration);

            setCurrentAdIndex((prev) => (prev + 1) % ads.length);
        };

        const interval = setInterval(showNextAd, 120000); // 2 minutes

        return () => {
            clearInterval(interval);
        };
    }, [ads, currentAdIndex]);

    // Real-time updates via WebSocket
    useEffect(() => {
        const unsubscribe1 = subscribe('flight_updated', (data) => {
            setFlights(prev => prev.map(f =>
                f.id === data.id ? { ...f, ...data } : f
            ));
            setLastUpdate(new Date());
        });

        const unsubscribe2 = subscribe('flight_created', () => {
            fetchFlights();
        });

        const unsubscribe3 = subscribe('ad_created', () => {
            fetchAds();
        });

        const unsubscribe4 = subscribe('ad_status_changed', (data) => {
            if (data.status !== 'Active') {
                setAds(prev => prev.filter(ad => ad.id !== data.id));
            }
        });

        return () => {
            unsubscribe1 && unsubscribe1();
            unsubscribe2 && unsubscribe2();
            unsubscribe3 && unsubscribe3();
            unsubscribe4 && unsubscribe4();
        };
    }, [subscribe, fetchFlights, fetchAds]);

    const getStatusIcon = (flight) => {
        if (flight.isCancelled) return <XCircle size={20} color="#ef4444" />;
        if (flight.isDelayed) return <AlertCircle size={20} color="#f59e0b" />;
        if (flight.isBoarding) return <TrendingUp size={20} color="#10b981" />;
        if (flight.status === 'On Time') return <CheckCircle size={20} color="#10b981" />;
        return <Clock size={20} color="#64748b" />;
    };

    const getStatusBadge = (flight) => {
        if (flight.isCancelled) return <span className="status-badge cancelled">CANCELLED</span>;
        if (flight.isDelayed) return <span className="status-badge delayed">DELAYED {flight.delayMinutes}m</span>;
        if (flight.isBoarding) return <span className="status-badge boarding">BOARDING</span>;
        if (flight.boardingStatus === 'Boarding Soon') return <span className="status-badge boarding-soon">BOARDING SOON</span>;
        if (flight.status === 'On Time') return <span className="status-badge on-time">ON TIME</span>;
        return <span className="status-badge scheduled">{flight.status}</span>;
    };

    const formatTime = (dateTime) => {
        if (!dateTime) return '--:--';
        return new Date(dateTime).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    if (loading) {
        return (
            <div className="flight-board-loading">
                <div className="loading-spinner"></div>
                <p>Loading live flight data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flight-board-error">
                <AlertCircle size={48} color="#ef4444" />
                <h3>Flight Data Unavailable</h3>
                <p>{error}</p>
                <button onClick={fetchFlights} className="retry-button">Retry</button>
            </div>
        );
    }

    return (
        <div className="flight-display-board">
            {/* Advertisement Overlay - Only if showOverlayAds is true */}
            <AnimatePresence>
                {showOverlayAds && showAd && ads[currentAdIndex] && (
                    <motion.div
                        className="ad-overlay"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="ad-content">
                            {ads[currentAdIndex].type === 'Image' && (
                                <img
                                    src={ads[currentAdIndex].contentUrl}
                                    alt={ads[currentAdIndex].title}
                                    className="ad-image"
                                />
                            )}
                            {ads[currentAdIndex].type === 'Video' && (
                                <video
                                    src={ads[currentAdIndex].contentUrl}
                                    autoPlay
                                    muted
                                    className="ad-video"
                                />
                            )}
                            <div className="ad-title">{ads[currentAdIndex].title}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            {!hideHeader && (
                <div className={`board-header ${type}`}>
                    <div className="board-title">
                        <Plane size={32} className="board-icon-main" />
                        <h1>{type === 'arrivals' ? 'ARRIVALS' : 'DEPARTURES'}</h1>
                        {terminal && <span className="terminal-badge">Terminal {terminal}</span>}
                        {gate && <span className="gate-badge">Gate {gate}</span>}
                    </div>
                    <div className="board-info">
                        <div className="live-indicator">
                            <span className="live-dot"></span>
                            LIVE
                        </div>
                        <div className="last-update">
                            Updated: {formatTime(lastUpdate)}
                        </div>
                    </div>
                </div>
            )}

            {/* Flight Table */}
            <div className="flight-table-container">
                <table className="flight-table">
                    <thead>
                        <tr>
                            <th>TIME</th>
                            <th>FLIGHT</th>
                            <th>AIRLINE</th>
                            <th>{type === 'arrivals' ? 'FROM' : 'TO'}</th>
                            <th>GATE</th>
                            <th>STATUS</th>
                            <th>BOARDING</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {flights.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="no-flights">
                                        <AlertCircle size={24} />
                                        <span>No flights scheduled</span>
                                    </td>
                                </tr>
                            ) : (
                                flights.map((flight, index) => (
                                    <motion.tr
                                        key={flight.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        transition={{ delay: index * 0.05 }}
                                        className={`flight-row ${flight.isCancelled ? 'cancelled' : ''} ${flight.isDelayed ? 'delayed' : ''} ${flight.isBoarding ? 'boarding' : ''}`}
                                    >
                                        <td className="time-cell">
                                            {formatTime(type === 'arrivals' ? flight.arrivalTime : flight.departureTime)}
                                        </td>
                                        <td className="flight-cell">
                                            <strong>{flight.flightNo}</strong>
                                        </td>
                                        <td className="airline-cell">{flight.airline}</td>
                                        <td className="destination-cell">
                                            {type === 'arrivals' ? flight.origin : flight.destination}
                                        </td>
                                        <td className="gate-cell">
                                            <span className="gate-number">{flight.gate}</span>
                                        </td>
                                        <td className="status-cell">
                                            <div className="status-with-icon">
                                                {getStatusIcon(flight)}
                                                {getStatusBadge(flight)}
                                            </div>
                                        </td>
                                        <td className="boarding-cell">
                                            {flight.boardingStatus}
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            {!hideFooter && (
                <div className="board-footer">
                    <div className="footer-info">
                        <span>🛫 {flights.filter(f => f.status === 'On Time').length} On Time</span>
                        <span>⏰ {flights.filter(f => f.isDelayed).length} Delayed</span>
                        <span>🚫 {flights.filter(f => f.isCancelled).length} Cancelled</span>
                        <span>✈️ {flights.length} Total Flights</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FlightDisplayBoard;
