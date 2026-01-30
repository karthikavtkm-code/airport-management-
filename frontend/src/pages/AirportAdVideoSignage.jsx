import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Plane, Video, Clock, Shield, AlertCircle, RefreshCw, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './AirportAdVideoSignage.css';

/**
 * AirportAdVideoSignage - A dedicated, isolated display page for video advertisements
 * and real-time flight orchestration. 
 * 
 * Rules:
 * - Video-only ad content
 * - Isolated CSS and logic
 * - NO shared global state with other operational pages
 * - Controlled video lifecycle
 */
const assetOverrides = {
    'Emergency Response Training': '/videos/video1.mp4',
    'Duty Free Flash Sale': '/videos/video2.mp4',
    'Luxury Lounge Offer': '/videos/video3.mp4',
    'Duty Free 20% Off': '/videos/video4.mp4',
    'Welcome to Terminal 1': '/videos/video7.mp4',
    'Airport Services & Amenities': '/videos/video6.mp4',
    'Luxury Travel Experience': '/videos/video5.mp4'
};

const AirportAdVideoSignage = () => {
    const { user } = useAuth();
    const { subscribe } = useSocket();

    // Local State (Purely isolated)
    const [ads, setAds] = useState([]);
    const [currentAdIndex, setCurrentAdIndex] = useState(0);
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastSync, setLastSync] = useState(new Date());
    const [error, setError] = useState(null);

    const FALLBACK_VIDEO = "/videos/video1.mp4";

    const handleVideoError = () => {
        console.warn('⚠️ Video playback error/stall detected. Rotating...');
        if (ads.length > 1) {
            setCurrentAdIndex(curr => (curr + 1) % ads.length);
        }
    };

    // Watchdog for frozen video (Black screen prevention)
    useEffect(() => {
        const interval = setInterval(() => {
            if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended && videoRef.current.readyState > 2) {
                const currentTime = videoRef.current.currentTime;
                if (currentTime === videoRef.current.lastCheckTime) {
                    console.warn('❄️ Video froze for 2 seconds. Force skipping.');
                    handleVideoError();
                }
                videoRef.current.lastCheckTime = currentTime;
            }
        }, 2000);
        return () => clearInterval(interval);
    }, [currentAdIndex, ads]);

    // Video Ref for lifecycle management
    const videoRef = useRef(null);

    // Initial Data Fetch
    const fetchData = useCallback(async () => {
        try {
            // Fetch Ads and Filter for VIDEO only
            const adRes = await axios.get('http://localhost:5000/api/stream/ads');
            if (adRes.data.success) {
                const videoAds = adRes.data.ads.filter(ad => ad.type === 'Video');
                const mappedAds = videoAds.map(ad => ({
                    ...ad,
                    contentUrl: assetOverrides[ad.title] || ad.contentUrl
                }));
                setAds(mappedAds);
            }

            // Fetch Live Flights
            const flightRes = await axios.get('http://localhost:5000/api/stream/live?limit=10');
            if (flightRes.data.success) {
                setFlights(flightRes.data.flights);
            }

            setError(null);
            setLoading(false);
            setLastSync(new Date());
        } catch (err) {
            console.error('[Signage Fetch Error]', err);
            setError('Data Link Offline');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();

        // Rotation Timer
        const rotationInterval = setInterval(() => {
            setAds(prev => {
                if (prev.length > 1) {
                    setCurrentAdIndex(curr => (curr + 1) % prev.length);
                }
                return prev;
            });
        }, 30000); // 30s per ad

        // Sync Timer
        const syncInterval = setInterval(fetchData, 60000);

        // Socket Listeners for Real-time
        const unsub1 = subscribe('flight_updated', (data) => {
            setFlights(prev => prev.map(f => f.id === data.id ? { ...f, ...data } : f));
            setLastSync(new Date());
        });

        // Cleanup: Stop all video playback and unload
        return () => {
            clearInterval(rotationInterval);
            clearInterval(syncInterval);
            unsub1 && unsub1();

            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.src = "";
                videoRef.current.load();
            }
        };
    }, [fetchData, subscribe]);

    // Handle video end to rotate immediately if needed
    const handleVideoEnd = () => {
        if (ads.length > 1) {
            setCurrentAdIndex(curr => (curr + 1) % ads.length);
        }
    };

    // Force video playback when ad changes (handle autoplay restrictions)
    useEffect(() => {
        if (videoRef.current && ads.length > 0) {
            const playVideo = async () => {
                try {
                    await videoRef.current.play();
                    console.log('🎬 Video playback started successfully');
                } catch (err) {
                    console.warn('⚠️ Autoplay blocked by browser:', err.message);
                    // Fallback: try again after user interaction
                }
            };
            playVideo();
        }
    }, [currentAdIndex, ads]);

    // Public display - accessible to all users
    // No authorization check needed for public signage displays

    return (
        <div className="ad-video-signage-root">
            {loading && (
                <div className="signage-loading-overlay">
                    <div className="signage-spinner" />
                    <p style={{ fontWeight: 700, letterSpacing: '2px' }}>INITIALIZING BROADCAST...</p>
                </div>
            )}

            {/* Header */}
            <header className="signage-top-bar">
                <div className="signage-brand">
                    <div className="signage-logo-ring">
                        <Plane size={24} color="#3b82f6" fill="#3b82f6" />
                    </div>
                    <div className="signage-title" onClick={() => window.location.href = '/'}>
                        <h1>AEROLINK DISPLAY</h1>
                        <span>GLOBAL TERMINAL NETWORK • CHANNEL 01</span>
                    </div>
                </div>

                <div className="signage-status-group" style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#475569' }}>SYSTEM TIME</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#475569' }}>SYNC STATE</div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, color: '#10b981' }}>ENCRYPTED</div>
                    </div>
                </div>
            </header>

            <main className="signage-main-layout">
                {/* Video Column (Advertisements) */}
                <section className="signage-video-column">
                    <div className="signage-video-viewport">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentAdIndex + (ads.length ? 'ad' : 'fallback')}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 1 }}
                                style={{ width: '100%', height: '100%' }}
                            >
                                <video
                                    ref={videoRef}
                                    src={ads.length > 0 ? ads[currentAdIndex].contentUrl : FALLBACK_VIDEO}
                                    autoPlay
                                    muted
                                    loop={ads.length === 0} // Loop fallback if it's the only thing
                                    playsInline
                                    onEnded={handleVideoEnd}
                                    onError={handleVideoError}
                                    onStalled={() => {
                                        console.warn('⚠️ Video stalled, attempting recovery...');
                                        handleVideoError();
                                    }}
                                    className="signage-video-asset"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        backgroundColor: '#000'
                                    }}
                                />
                                <div className="signage-video-overlay">
                                    <div className="signage-video-badge">
                                        {ads.length > 0 ? 'PREMIUM PARTNER' : 'SYSTEM STANDBY'}
                                    </div>
                                    <div className="signage-video-info">
                                        <h2>{ads.length > 0 ? ads[currentAdIndex].title : 'AeroLink Broadcast System'}</h2>
                                    </div>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </section>

                {/* Info Column (Flight Orchestration) */}
                <aside className="signage-info-column">
                    <div className="signage-board-container">
                        <div className="signage-mini-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <RefreshCw size={16} className="spinning" style={{ color: '#3b82f6' }} />
                                <h3>LIVE FLIGHT FEED</h3>
                            </div>
                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#475569' }}>
                                UPDATED {lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>

                        <div className="signage-flight-list" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {flights.slice(0, 9).map((flight) => (
                                <div key={flight.id} style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    padding: '12px 16px',
                                    borderRadius: '12px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontSize: '1rem', fontWeight: 900, letterSpacing: '1px' }}>{flight.flightNo}</div>
                                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748b' }}>{flight.destination}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{
                                            fontSize: '0.65rem',
                                            fontWeight: 900,
                                            color: flight.status === 'Delayed' ? '#ef4444' : flight.status === 'Boarding' ? '#10b981' : '#3b82f6',
                                            padding: '2px 8px',
                                            background: 'rgba(255,255,255,0.05)',
                                            borderRadius: '4px',
                                            marginBottom: '4px'
                                        }}>
                                            {flight.status.toUpperCase()}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{flight.gate}</div>
                                    </div>
                                </div>
                            ))}
                            {flights.length === 0 && !loading && (
                                <div className="signage-empty-state">
                                    <AlertCircle size={32} />
                                    <p>No active flight movements</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="signage-alerts" style={{ marginTop: '2rem', padding: '1.25rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '1rem', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                            <Shield size={18} color="#3b82f6" />
                            <h4 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 900 }}>SECURITY PROTOCOL</h4>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.4 }}>
                            Checkpoints Alpha & Beta current wait time: <span style={{ color: '#10b981', fontWeight: 800 }}>UNDER 5 MINS</span>.
                        </p>
                    </div>
                </aside>
            </main>

            {/* Footer Ticker */}
            <footer className="signage-footer">
                <div className="signage-ticker-label">URGENT</div>
                <div className="signage-ticker-wrap">
                    <div className="signage-ticker-text">
                        ALL PASSENGERS FOR FLIGHTS IN THE NEXT 2 HOURS SHOULD PROCEED TO DEPARTURE HALL •
                        PLEASE DO NOT LEAVE BAGGAGE UNATTENDED • MASKS OPTIONAL •
                        ENJOY COMPLIMENTARY WIFI AT ALL LOUNGES •
                        ALL PASSENGERS FOR FLIGHTS IN THE NEXT 2 HOURS SHOULD PROCEED TO DEPARTURE HALL •
                        PLEASE DO NOT LEAVE BAGGAGE UNATTENDED
                    </div>
                </div>
            </footer>

            {/* Exit Shortcut (Admin/Manager only or for testing) */}
            {(user?.role === 'Admin' || user?.role === 'Manager') && (
                <button
                    className="signage-exit-btn"
                    onClick={() => window.location.href = '/dashboard'}
                >
                    <X size={14} style={{ marginRight: '6px' }} />
                    EXIT DISPLAY
                </button>
            )}
        </div>
    );
};

export default AirportAdVideoSignage;
