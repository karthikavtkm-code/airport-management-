import React, { useState, useEffect, useCallback, lazy, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Video, Tv, Info, AlertCircle, Clock, Shield } from 'lucide-react';
import axios from 'axios';
import FlightDisplayBoard from '../components/FlightDisplayBoard';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import './AirportDisplayPage.css';

const assetOverrides = {
    'Emergency Response Training': '/videos/video1.mp4',
    'Duty Free Flash Sale': '/videos/video2.mp4',
    'Luxury Lounge Offer': '/videos/video3.mp4',
    'Duty Free 20% Off': '/videos/video4.mp4',
    'Welcome to Terminal 1': '/videos/video7.mp4',
    'Airport Services & Amenities': '/videos/video6.mp4',
    'Luxury Travel Experience': '/videos/video5.mp4'
};

const AirportDisplayPage = () => {
    const { user } = useAuth();
    const { subscribe } = useSocket();
    const [activeStream, setActiveStream] = useState(null);
    const [ads, setAds] = useState([]);
    const [currentAdIndex, setCurrentAdIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const videoRef = useRef(null);
    const adVideoRef = useRef(null);

    // Live Clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Fetch Ads for dedicated section
    const fetchAds = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/stream/ads');
            if (response.data.success) {
                const videoAds = response.data.ads.filter(ad => ad.type === 'Video');
                const mappedAds = videoAds.map(ad => ({
                    ...ad,
                    content_url: assetOverrides[ad.title] || ad.content_url
                }));
                setAds(mappedAds);
            }
        } catch (err) {
            console.error('Failed to fetch ads', err);
        }
    }, []);

    // Fetch active stream
    const fetchStreams = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/stream/status');
            if (res.data.streams) {
                const live = res.data.streams.find(s => s.status === 'Live' || s.state === 'Live');
                if (live) {
                    setActiveStream({
                        name: live.source || live.name,
                        url: '/videos/video1.mp4', // Use local video for stream stability
                        category: live.category
                    });
                }
            }
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch streams', err);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAds();
        fetchStreams();

        const adInterval = setInterval(() => {
            setAds(prev => {
                if (prev.length > 0) {
                    setCurrentAdIndex(idx => (idx + 1) % prev.length);
                }
                return prev;
            });
        }, 20000);

        const unsub = subscribe('stream_started', (data) => {
            setActiveStream({
                name: data.name,
                url: data.url || '/videos/video1.mp4',
                category: data.category
            });
        });

        const unsub2 = subscribe('all_streams_stopped', () => {
            setActiveStream(null);
        });

        return () => {
            clearInterval(adInterval);
            if (typeof unsub === 'function') unsub();
            if (typeof unsub2 === 'function') unsub2();

            // Cleanup video resources
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.src = "";
            }
            if (adVideoRef.current) {
                adVideoRef.current.pause();
                adVideoRef.current.src = "";
            }
        };
    }, [fetchAds, fetchStreams, subscribe]);

    // Force play videos when they change
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.play().catch(e => console.log('Autoplay blocked:', e));
        }
    }, [activeStream]);

    useEffect(() => {
        if (adVideoRef.current) {
            adVideoRef.current.play().catch(e => console.log('Ad Autoplay blocked:', e));
        }
    }, [currentAdIndex, ads]);

    return (
        <div className="airport-display-page">
            {/* Global Header */}
            <header className="display-page-header">
                <div className="header-brand">
                    <Plane size={32} className="brand-icon" />
                    <div className="brand-meta">
                        <h1>AEROLINK HUB</h1>
                        <span>GLOBAL TERMINAL SIGNAGE • {activeStream ? 'LIVE FEED ACTIVE' : 'SYSTEM STANDBY'}</span>
                    </div>
                </div>

                <div className="header-status">
                    <div className="status-item">
                        <span className="status-label">TEMP</span>
                        <span className="status-value">24°C</span>
                    </div>
                    <div className="status-item">
                        <span className="status-label">LOCATION</span>
                        <span className="status-value">INTERNATIONAL</span>
                    </div>
                    <div className="clock-wrapper">
                        <div className="digital-clock">
                            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                        </div>
                    </div>
                </div>
            </header>

            <div className="display-layout-vertical">
                {/* Top Section: Flight Board */}
                <div className="display-section board-section">
                    <FlightDisplayBoard
                        showOverlayAds={false}
                        limit={8}
                        hideFooter={true}
                        hideHeader={false}
                        type="departures"
                    />
                </div>

                {/* Bottom Section: Cinematic Video Feed & Ads */}
                <div className="display-section cinematic-section">
                    <div className="media-grid">
                        <div className="live-stream-box">
                            <div className="media-header">
                                <Video size={18} />
                                <h3>{activeStream ? `LIVE FEED: ${activeStream.name}` : 'AERO-CAM 01: TERMINAL OVERVIEW'}</h3>
                                <span className="live-tag">LIVE</span>
                            </div>
                            <video
                                ref={videoRef}
                                src={activeStream ? activeStream.url : '/videos/video1.mp4'}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="media-asset"
                            />
                        </div>

                        <div className="ads-stream-box">
                            <div className="media-header">
                                <Tv size={18} />
                                <h3>PREMIUM PARTNER BROADCAST</h3>
                            </div>
                            <AnimatePresence mode="wait">
                                {ads.length > 0 ? (
                                    <motion.div
                                        key={currentAdIndex}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="media-asset-container"
                                    >
                                        <video
                                            ref={adVideoRef}
                                            src={ads[currentAdIndex].content_url}
                                            autoPlay
                                            muted
                                            loop
                                            className="media-asset"
                                            playsInline
                                        />
                                        <div className="ad-cinematic-overlay">
                                            <h4>{ads[currentAdIndex].title}</h4>
                                            <p>{ads[currentAdIndex].display_location}</p>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="media-placeholder">
                                        <Info size={32} />
                                        <p>AEROLINK MEDIA NETWORK</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Ticker */}
            <footer className="display-footer">
                <div className="footer-ticker">
                    <p>
                        WELCOME TO GLOBAL INTERNATIONAL HUB • PLEASE CHECK GATE ASSIGNMENTS REGULARLY •
                        COMPLIMENTARY WIFI AVAILABLE: "AIRPORT_FREE_GUEST" • THANK YOU FOR TRAVELING WITH US •
                        AIRPORT SECURITY NOTICE: UNATTENDED BAGGAGE WILL BE REMOVED •
                        AEROLINK PREMIER LOUNGE ACCESS AVAILABLE FOR FIRST CLASS PASSENGERS •
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default AirportDisplayPage;
