import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Video, AlertCircle, Info } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import './SidebarAds.css';

const SidebarAds = () => {
    const [ads, setAds] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [error, setError] = useState(false);
    const { subscribe } = useSocket();
    const videoRef = useRef(null);
    const FALLBACK_VIDEO = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

    const fetchAds = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/stream/ads?location=sidebar');
            if (res.data.success) {
                // strict rule: VIDEO-only
                const videoAds = res.data.ads.filter(ad => ad.type === 'Video');
                setAds(videoAds);
                if (videoAds.length === 0) setError(false);
            }
        } catch (err) {
            console.error('Ad fetch error:', err);
            // Non-intrusive error handling (just don't show or show fallback empty)
        }
    };

    useEffect(() => {
        fetchAds();

        // Real-time updates via Socket
        // We only refresh data, we don't reset index unless necessary to avoid jumps
        const unsub1 = subscribe('ad_created', fetchAds);
        const unsub2 = subscribe('ad_status_changed', fetchAds);
        const unsub3 = subscribe('ad_deleted', fetchAds);

        return () => {
            if (unsub1) unsub1();
            if (unsub2) unsub2();
            if (unsub3) unsub3();
        };
    }, [subscribe]);

    const handleVideoEnd = () => {
        if (ads.length > 1) {
            setCurrentIndex(prev => (prev + 1) % ads.length);
        } else if (videoRef.current) {
            // If only 1 video, loop it
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(() => { });
        }
    };

    const handleVideoError = () => {
        console.warn('Sidebar video failed to load. Skipping.');
        if (ads.length > 1) {
            setCurrentIndex(prev => (prev + 1) % ads.length);
        } else {
            // If the only video fails, hide the player temporarily
            setError(true);
        }
    };

    const currentAd = ads.length > 0 ? ads[currentIndex] : {
        id: 'fallback',
        title: 'AeroLink Broadcast',
        contentUrl: FALLBACK_VIDEO
    };

    return (
        <div className="sidebar-ads-container">
            <div
                className="sidebar-ads-header"
                onClick={() => window.open('/ad-video-signage', '_blank')}
                style={{ cursor: 'pointer' }}
            >
                <Video size={14} className="ads-icon-header" />
                <span className="ads-header-text">Ad Video Signage</span>
            </div>

            <div
                className="sidebar-video-wrapper"
                onClick={() => window.open('/ad-video-signage', '_blank')}
                style={{ cursor: 'pointer' }}
            >
                <video
                    ref={videoRef}
                    key={currentAd.id} // Forces re-render on ad change
                    src={currentAd.contentUrl}
                    className="sidebar-video-player"
                    autoPlay
                    muted
                    playsInline
                    onEnded={handleVideoEnd}
                    onError={handleVideoError}
                    style={{}} // Styles moved to CSS
                />

                {/* Overlay Information */}
                <div className="sidebar-ad-overlay">
                    <span className="ad-badge">SPONSORED</span>
                    <div className="ad-meta">
                        <span className="ad-title">{currentAd.title}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SidebarAds;
