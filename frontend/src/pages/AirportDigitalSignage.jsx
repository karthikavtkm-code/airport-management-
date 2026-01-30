import React from 'react';
import { Monitor, Shield, ShoppingBag, Coffee, Info, MapPin, Radio, Clock } from 'lucide-react';
import './AirportDigitalSignage.css';

const AirportDigitalSignage = () => {
    // YouTube Video Configurations
    // Format: https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&loop=1&playlist=VIDEO_ID
    const sections = [
        {
            title: 'Emergency Response Training',
            videoId: '7N_wH1tOaLo', // Airport Emergency Exercise
            icon: <Shield size={20} />,
            category: 'SAFETY FIRST'
        },
        {
            title: 'Duty Free Flash Sale',
            videoId: '_-Yq83P-6fE', // Dubai Duty Free
            icon: <ShoppingBag size={20} />,
            category: 'SHOPPING'
        },
        {
            title: 'Luxury Lounge Offer',
            videoId: 'V62r78qWb90', // Qatar Airways Lounge
            icon: <Coffee size={20} />,
            category: 'PREMIUM'
        },
        {
            title: 'Duty Free 20% Off',
            videoId: 'S-7A6xS0h7o', // Airport Shopping Promo
            icon: <ShoppingBag size={20} />,
            category: 'EXCLUSIVE'
        },
        {
            title: 'Welcome to Terminal 1',
            videoId: 'kTMmS7K310s', // Airport Overview
            icon: <MapPin size={20} />,
            category: 'WELCOME'
        },
        {
            title: 'Airport Services & Amenities',
            videoId: 'v0u0E3s6cR8', // Airport Services
            icon: <Info size={20} />,
            category: 'INFORMATION'
        }
    ];

    const getYoutubeUrl = (videoId) => {
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1`;
    };

    return (
        <div className="digital-signage-root">
            <header className="signage-header">
                <div className="signage-header-title">
                    <h1>AEROLINK DIGITAL SIGNAGE</h1>
                    <span>REGIONAL HUB • MULTIMEDIA COMMAND CENTER</span>
                </div>
                <div className="live-indicator">
                    <div className="live-dot"></div>
                    BROADCAST LIVE
                </div>
            </header>

            <main className="signage-grid">
                {sections.map((section, index) => (
                    <div className="signage-card" key={index}>
                        <div className="video-container">
                            <iframe
                                src={getYoutubeUrl(section.videoId)}
                                title={section.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                        <div className="card-info">
                            <div className="card-status">
                                <div className="status-dot"></div>
                                {section.category} • CURRENTLY PLAYING
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                                <div style={{ color: 'var(--signage-accent)' }}>{section.icon}</div>
                                <h2>{section.title}</h2>
                            </div>
                        </div>
                    </div>
                ))}
            </main>

            <footer className="signage-footer">
                <div style={{ display: 'flex', gap: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={16} />
                        <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} GST</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Radio size={16} />
                        <span>NETWORK: AEROLINK-SIG-NET-01</span>
                    </div>
                </div>
                <div>© 2026 AEROLINK PREMIER AIRPORT MANAGEMENT SYSTEM</div>
            </footer>
        </div>
    );
};

export default AirportDigitalSignage;
