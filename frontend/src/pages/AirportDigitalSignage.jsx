import React from 'react';
import { Monitor, Shield, ShoppingBag, Coffee, Info, MapPin, Radio, Clock, Video } from 'lucide-react';
import SignageVideoCard from '../components/SignageVideoCard';
import './AirportDigitalSignage.css';

const AirportDigitalSignage = () => {
    // Unique local media sources from /public/videos/
    const sections = [
        {
            title: 'Main Terminal Feed',
            videoUrl: 'grpc (1).mp4',
            icon: <Shield size={20} />,
            category: 'LIVE BROADCAST'
        },
        {
            title: 'Flight Information Display',
            videoUrl: 'grpc (2).mp4',
            icon: <Radio size={20} />,
            category: 'REAL-TIME'
        },
        {
            title: 'Security Awareness',
            videoUrl: 'grpc (3).mp4',
            icon: <Info size={20} />,
            category: 'SAFETY'
        },
        {
            title: 'Lounge Promotions',
            videoUrl: 'grpc (4).mp4',
            icon: <Coffee size={20} />,
            category: 'PREMIUM'
        },
        {
            title: 'Duty Free Offers',
            videoUrl: 'grpc (5).mp4',
            icon: <ShoppingBag size={20} />,
            category: 'SHOPPING'
        },
        {
            title: 'Airport Directions',
            videoUrl: 'grpc (6).mp4',
            icon: <MapPin size={20} />,
            category: 'WAYFINDING'
        }
    ];

    return (
        <div className="digital-signage-root">
            <header className="signage-header">
                <div className="signage-header-title">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div className="signage-logo">
                            <Monitor size={32} />
                        </div>
                        <div>
                            <h1>AEROLINK DIGITAL SIGNAGE</h1>
                            <span>REGIONAL HUB • MULTIMEDIA COMMAND CENTER</span>
                        </div>
                    </div>
                </div>
                <div className="live-broadcast-status">
                    <Video size={18} />
                    <span>BROADCAST NETWORK ACTIVE</span>
                    <div className="live-badge">06 NODES ONLINE</div>
                </div>
            </header>

            <main className="signage-grid">
                {sections.map((section, index) => (
                    <div className="signage-card" key={index}>
                        <div className="video-viewport">
                            <SignageVideoCard
                                videoUrl={section.videoUrl}
                                title={section.title}
                                category={section.category}
                                icon={section.icon}
                            />
                        </div>
                    </div>
                ))}
            </main>

            <footer className="signage-footer">
                <div className="footer-status-bar">
                    <div className="status-item">
                        <Clock size={16} />
                        <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} GST</span>
                    </div>
                    <div className="status-item">
                        <Radio size={16} />
                        <span>PROTOCOL: DIRECT-LOCAL-STREAM</span>
                    </div>
                    <div className="status-item">
                        <Shield size={16} />
                        <span>SECURE BROADCAST</span>
                    </div>
                </div>
                <div className="footer-copyright">
                    © 2026 AEROLINK PREMIER | MISSION CRITICAL SIGNAGE v2.5
                </div>
            </footer>
        </div>
    );
};

export default AirportDigitalSignage;
