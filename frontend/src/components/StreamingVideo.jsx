import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Loader2, AlertCircle, Radio } from 'lucide-react';

const StreamingVideo = ({ videoUrl, title, category }) => {
    const videoRef = useRef(null);
    const [status, setStatus] = useState('CONNECTING'); // CONNECTING, LIVE, ERROR
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    // Using refs to maintain state across re-renders without triggering them
    const mediaSourceRef = useRef(null);
    const sourceBufferRef = useRef(null);
    const queueRef = useRef([]);
    const socketRef = useRef(null);

    useEffect(() => {
        let isMounted = true;
        let playAttemptInterval;

        const cleanup = () => {
            console.log(`[MSE] Cleaning up stream for ${title}`);
            if (socketRef.current) {
                socketRef.current.emit('stop_stream', { video_url: videoUrl });
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            if (playAttemptInterval) clearInterval(playAttemptInterval);

            const video = videoRef.current;
            if (video) {
                video.pause();
                video.removeAttribute('src');
                video.load();
            }

            mediaSourceRef.current = null;
            sourceBufferRef.current = null;
            queueRef.current = [];
        };

        const initStream = () => {
            const video = videoRef.current;
            if (!video) return;

            // 1. Initialize Socket
            // forceNew ensures each card gets its own dedicated channel, 
            // otherwise they share the same socket and receive each other's data
            const socket = io('http://localhost:5000/digital-signage', {
                transports: ['websocket'],
                reconnection: true,
                reconnectionAttempts: Infinity,
                forceNew: true
            });
            socketRef.current = socket;

            // 2. Initialize MediaSource
            const mediaSource = new MediaSource();
            mediaSourceRef.current = mediaSource;
            video.src = URL.createObjectURL(mediaSource);

            const appendFromQueue = () => {
                const sb = sourceBufferRef.current;
                if (sb && !sb.updating && queueRef.current.length > 0) {
                    try {
                        const chunk = queueRef.current.shift();
                        sb.appendBuffer(chunk);
                    } catch (e) {
                        console.error(`[MSE] ${title} append error:`, e);
                    }
                }
            };

            mediaSource.addEventListener('sourceopen', () => {
                console.log(`[MSE] SourceOpen for ${title}`);
                // Baseline H.264
                const codec = 'video/mp4; codecs="avc1.42E01E"';

                if (!MediaSource.isTypeSupported(codec)) {
                    setError('Codec not supported');
                    setStatus('ERROR');
                    return;
                }

                try {
                    const sb = mediaSource.addSourceBuffer(codec);
                    sb.mode = 'sequence';
                    sourceBufferRef.current = sb;

                    sb.addEventListener('updateend', appendFromQueue);
                    sb.addEventListener('error', (e) => {
                        console.error(`[MSE] ${title} SourceBuffer error:`, e);
                        setStatus('ERROR');
                    });
                } catch (e) {
                    console.error(`[MSE] ${title} failed to add SourceBuffer:`, e);
                    setStatus('ERROR');
                }
            });

            // 3. Socket Event Handlers
            socket.on('connect', () => {
                console.log(`[Socket] Connected for ${title} (${videoUrl})`);
                socket.emit('start_stream', {
                    video_url: videoUrl,
                    width: 480, // Slightly lower for simultaneous 6-grid stability
                    height: 270
                });
            });

            socket.on('video_chunk', (payload) => {
                if (!isMounted) return;

                // IMPORTANT: Filter by streamId to ensure this card only processes its OWN video
                // especially if sockets are being shared or multiplexed at the gateway level
                if (payload.streamId && payload.streamId !== videoUrl) {
                    return;
                }

                // Compatibility layer for payload structure
                const data = payload.data || payload;
                const uint8Array = new Uint8Array(data);

                const sb = sourceBufferRef.current;
                if (sb && !sb.updating) {
                    try {
                        sb.appendBuffer(uint8Array);
                        if (status !== 'LIVE') setStatus('LIVE');
                    } catch (e) {
                        // If buffer full, queue it
                        queueRef.current.push(uint8Array);
                    }
                } else {
                    queueRef.current.push(uint8Array);
                }

                // Buffer Management: Limit queue size to 10MB to prevent memory leaks
                if (queueRef.current.length > 200) {
                    queueRef.current.splice(0, 100);
                    console.warn(`[MSE] ${title} queue too large, dropping chunks`);
                }
            });

            socket.on('stream_error', (err) => {
                console.error(`[Socket] ${title} stream error:`, err);
                setStatus('ERROR');
                setError(err.message);
                // Auto-retry after 5s
                setTimeout(() => setRetryCount(prev => prev + 1), 5000);
            });

            socket.on('disconnect', () => {
                setStatus('CONNECTING');
            });

            // 4. Playback Management
            playAttemptInterval = setInterval(() => {
                if (video.paused && video.readyState >= 2) {
                    video.play().catch(() => { });
                }

                // Heartbeat check: if we haven't received data for 10s and status is LIVE, reconnect
                // (Actually handle this via refresh if stalled)
            }, 2000);
        };

        cleanup();
        initStream();

        return () => {
            isMounted = false;
            cleanup();
        };
    }, [videoUrl, title, retryCount]);

    return (
        <div className="streaming-video-wrapper">
            <div className="streaming-overlay">
                <div className={`status-badge ${status.toLowerCase()}`}>
                    {status === 'CONNECTING' && <Loader2 size={12} className="animate-spin" />}
                    {status === 'LIVE' && <div className="live-dot" />}
                    {status === 'ERROR' && <AlertCircle size={12} />}
                    {status}
                </div>
                {status === 'LIVE' && (
                    <div className="sync-badge">
                        <Radio size={12} /> SYNC ACTIVE
                    </div>
                )}
            </div>

            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="signage-video-element"
                style={{ backgroundColor: '#000' }}
            />

            {status === 'ERROR' && (
                <div className="error-fallback">
                    <AlertCircle size={32} />
                    <p>{error || 'Stream Unavailable'}</p>
                    <button
                        onClick={() => setRetryCount(prev => prev + 1)}
                        className="retry-button"
                    >
                        RETRY CONNECTION
                    </button>
                </div>
            )}

            <div className="video-metadata">
                <span className="metadata-category">{category}</span>
                <h4 className="metadata-title">{title}</h4>
            </div>
        </div>
    );
};

export default StreamingVideo;
