import React, { useRef, useState, useEffect } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';

const SignageVideoCard = ({ videoUrl, title, category, icon }) => {
    const videoRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    const videoPath = `/videos/${videoUrl}`;

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleLoadStart = () => setIsLoading(true);
        const handleCanPlay = () => {
            setIsLoading(false);
            setError(false);
            video.play().catch(err => {
                console.warn("Autoplay was prevented:", err);
            });
        };
        const handleError = () => {
            console.error(`Error loading video: ${videoPath}`);
            setError(true);
            setIsLoading(false);
        };

        video.addEventListener('loadstart', handleLoadStart);
        video.addEventListener('canplay', handleCanPlay);
        video.addEventListener('error', handleError);

        return () => {
            video.removeEventListener('loadstart', handleLoadStart);
            video.removeEventListener('canplay', handleCanPlay);
            video.removeEventListener('error', handleError);
        };
    }, [videoPath, retryCount]);

    const handleRetry = () => {
        setRetryCount(prev => prev + 1);
        setError(false);
        setIsLoading(true);
        if (videoRef.current) {
            videoRef.current.load();
        }
    };

    return (
        <div className="streaming-video-wrapper">
            <div className="streaming-overlay">
                <div className={`status-badge ${error ? 'error' : isLoading ? 'connecting' : 'live'}`}>
                    {isLoading && <Loader2 size={12} className="animate-spin" />}
                    {!isLoading && !error && <div className="live-dot" />}
                    {error && <AlertCircle size={12} />}
                    {error ? 'ERROR' : isLoading ? 'LOADING' : 'LIVE'}
                </div>
                {!error && !isLoading && (
                    <div className="sync-badge">
                        SYNC ACTIVE
                    </div>
                )}
            </div>

            <video
                ref={videoRef}
                key={`${videoPath}-${retryCount}`}
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                preload="auto"
                className="signage-video-element"
                style={{ backgroundColor: '#000', objectFit: 'cover' }}
            >
                <source src={videoPath} type="video/mp4" />
                Your browser does not support the video tag.
            </video>

            {isLoading && (
                <div className="video-loading-placeholder">
                    <Loader2 size={48} className="animate-spin text-blue-500" />
                    <p>Priming Stream...</p>
                </div>
            )}

            {error && (
                <div className="error-fallback">
                    <AlertCircle size={32} />
                    <p>Stream Signal Lost</p>
                    <button onClick={handleRetry} className="retry-button">
                        RETRY SIGNAL
                    </button>
                </div>
            )}

            <div className="video-metadata">
                <div className="metadata-header">
                    {icon && <span className="metadata-icon">{icon}</span>}
                    <span className="metadata-category">{category}</span>
                </div>
                <h4 className="metadata-title">{title}</h4>
            </div>
        </div>
    );
};

export default SignageVideoCard;
