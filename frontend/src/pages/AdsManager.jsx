import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit2, Trash2, Play, Pause, Monitor, Image as ImageIcon,
    Video, ExternalLink, Filter, Search, Calendar, Clock,
    CheckCircle, AlertCircle, MoreVertical, Layout, MapPin
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotification } from '../context/NotificationContext';
import { useSocket } from '../context/SocketContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import './OperationsInfrastructureDashboard.css';
import './AdsManager.css';

// Local Asset Overrides (Strictly VIEW-ONLY, no DB modification)
const assetOverrides = {
    'Emergency Response Training': '/videos/video1.mp4',
    'Duty Free Flash Sale': '/videos/video2.mp4',
    'Luxury Lounge Offer': '/videos/video3.mp4',
    'Duty Free 20% Off': '/videos/video4.mp4',
    'Welcome to Terminal 1': '/videos/video7.mp4',
    'Airport Services & Amenities': '/videos/video6.mp4',
    'Luxury Travel Experience': '/videos/video5.mp4'
};

const VideoPreview = ({ src, ad }) => {
    const [videoError, setVideoError] = useState(false);
    const videoRef = useRef(null);

    // Video plays only when ad status is 'Active' (Resume clicked)
    const isPlaying = ad.status === 'Active';

    useEffect(() => {
        if (!videoRef.current) return;

        if (isPlaying) {
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // Fail silently or handle blocking
                });
            }
        } else {
            videoRef.current.pause();
            // Reset to beginning when paused
            videoRef.current.currentTime = 0;
        }
    }, [isPlaying]);

    // Cleanup and resource release
    useEffect(() => {
        return () => {
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.src = "";
                videoRef.current.load();
            }
        };
    }, []);

    const handleVideoError = () => {
        setVideoError(true);
        console.error(`[Video Error] Failed to load signage asset: ${src}`);
    };

    if (videoError) {
        return (
            <div className="ad-preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1e293b', color: '#64748b', flexDirection: 'column', gap: '8px' }}>
                <Video size={48} />
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Stream error</span>
            </div>
        );
    }

    return (
        <div className="ad-preview-container">
            <video
                ref={videoRef}
                src={src}
                muted
                loop
                playsInline
                autoPlay
                className="ad-preview-asset"
                onError={handleVideoError}
                style={{ filter: isPlaying ? 'none' : 'brightness(0.6)' }}
            />
            {!isPlaying && (
                <div className="video-play-hint">
                    <Play size={40} color="white" fill="white" />
                </div>
            )}
        </div>
    );
};

const ImagePreview = ({ src, alt }) => {
    const [hasError, setHasError] = useState(false);
    return (
        <div className="ad-preview-container">
            {hasError ? (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', color: '#94a3b8', flexDirection: 'column', gap: '8px' }}>
                    <ImageIcon size={48} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Image unavailable</span>
                </div>
            ) : (
                <img
                    src={src}
                    alt={alt}
                    onError={() => setHasError(true)}
                    className="ad-preview-asset"
                />
            )}
        </div>
    );
};
const AdsManager = () => {
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editAd, setEditAd] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, title: '' });
    const [localPlayState, setLocalPlayState] = useState({}); // Local playback state for VIEW-ONLY ads

    const { success, error, info } = useNotification();
    const { subscribe } = useSocket();

    const fetchAds = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/stream/ads');
            if (response.data.success) {
                const mappedAds = response.data.ads.map(ad => ({
                    ...ad,
                    contentUrl: assetOverrides[ad.title] || ad.contentUrl
                }));
                setAds(mappedAds);
            }
        } catch (err) {
            console.error('[Ads Fetch Error]', err);
            error('Failed to load advertisements');
        } finally {
            setLoading(false);
        }
    }, [error]);

    useEffect(() => {
        fetchAds();
    }, [fetchAds]);

    // WebSocket Listeners
    useEffect(() => {
        const cleanup1 = subscribe('ad_created', fetchAds);
        const cleanup2 = subscribe('ad_status_changed', fetchAds);
        const cleanup3 = subscribe('ad_deleted', fetchAds);

        return () => {
            cleanup1 && cleanup1();
            cleanup2 && cleanup2();
            cleanup3 && cleanup3();
        };
    }, [subscribe, fetchAds]);

    const handleToggleStatus = async (ad) => {
        if (assetOverrides[ad.title]) {
            // VIEW-ONLY Mode: Toggle local playback without DB modification for local assets
            setLocalPlayState(prev => ({ ...prev, [ad.id]: !prev[ad.id] }));
            info(`Local playback ${!localPlayState[ad.id] ? 'started' : 'paused'}`);
            return;
        }

        const newStatus = ad.status === 'Active' ? 'Paused' : 'Active';
        try {
            await axios.patch(`http://localhost:5000/api/stream/ads/${ad.id}/status`, { status: newStatus });
            success(`Advertisement ${newStatus.toLowerCase()} successfully`);
        } catch (err) {
            error('Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/stream/ads/${id}`);
            success('Advertisement removed from registry');
            setConfirmModal({ isOpen: false, id: null });
            fetchAds();
        } catch (err) {
            error('Failed to delete advertisement');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        try {
            if (editAd) {
                // Not implemented in backend yet, but we'll use status patch for now if needed
                // For a full system, we'd have a PUT endpoint
                await axios.patch(`http://localhost:5000/api/stream/ads/${editAd.id}/status`, { status: data.status });
                success('Ad configuration updated');
            } else {
                await axios.post('http://localhost:5000/api/stream/ads', data);
                success('New advertisement deployed to network');
            }
            setShowModal(false);
            setEditAd(null);
            fetchAds();
        } catch (err) {
            error('Failed to save advertisement');
        }
    };

    const filteredAds = ads.filter(ad =>
        (ad.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ad.location || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="premium-infra-container">
            <header className="infra-header">
                <div className="infra-title-wrap">
                    <h1>Digital Signage Command</h1>
                    <p>Manage real-time advertisements and informational displays across terminals</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-outline" onClick={() => window.open('/ad-video-signage', '_blank')}>
                        <Video size={18} /> Video Signage
                    </button>
                    <button className="btn btn-outline" onClick={() => window.open('/flight-display', '_blank')}>
                        <Monitor size={18} /> Presentation Mode
                    </button>
                    <button className="btn btn-primary" onClick={() => { setEditAd(null); setShowModal(true); }}>
                        <Plus size={18} /> New Broadcast
                    </button>
                </div>
            </header>

            <div className="infra-kpi-grid">
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}><Monitor size={24} /></div>
                    <div className="infra-kpi-content"><h3>Active Displays</h3><p className="val">{ads.length > 0 ? '12 Active' : 'Offline'}</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><Play size={24} /></div>
                    <div className="infra-kpi-content"><h3>Running Ads</h3><p className="val">{ads.filter(a => a.status !== 'Paused').length}</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><Clock size={24} /></div>
                    <div className="infra-kpi-content"><h3>Avg Duration</h3><p className="val">15s</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#f8fafc', color: '#6366f1' }}><Layout size={24} /></div>
                    <div className="infra-kpi-content"><h3>Network Load</h3><p className="val">Nominal</p></div>
                </div>
            </div>

            <div className="infra-surface">
                <div className="infra-table-header">
                    <div className="infra-search">
                        <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} size={20} />
                        <input
                            placeholder="Search broadcasts or locations..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="ad-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', padding: '1.5rem' }}>
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <div key={i} className="ad-premium-card loading-skeleton" style={{ height: '400px', borderRadius: '1.5rem' }} />
                        ))
                    ) : filteredAds.length === 0 ? (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '10rem 4rem', opacity: 0.5 }}>
                            <AlertCircle size={64} style={{ margin: '0 auto 1.5rem', color: '#64748b' }} />
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>No active broadcasts</h2>
                            <p>Connect new display assets to start broadcasting</p>
                        </div>
                    ) : filteredAds.map(ad => (
                        <motion.div
                            key={ad.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="ad-premium-card"
                            style={{ background: 'white', borderRadius: '1.5rem', border: '1px solid #e2e8f0' }}
                        >
                            {ad.type === 'Video' ? (
                                <VideoPreview
                                    src={assetOverrides[ad.title] || ad.contentUrl}
                                    ad={{
                                        ...ad,
                                        status: assetOverrides[ad.title]
                                            ? (localPlayState[ad.id] ? 'Active' : 'Paused')
                                            : ad.status
                                    }}
                                />
                            ) : (
                                <ImagePreview src={ad.contentUrl} alt={ad.title} />
                            )}

                            <div className="ad-overlay-badges">
                                <div className="ad-type-badge">
                                    {ad.type === 'Video' ? <Video size={12} /> : <ImageIcon size={12} />}
                                    {ad.type}
                                </div>
                                <div className={`ad-status-badge ${(ad.status || 'Active').toLowerCase()}`}>
                                    {ad.status || 'Active'}
                                </div>
                            </div>

                            <div className="ad-card-body">
                                <div className="ad-card-title-row">
                                    <h3>{ad.title}</h3>
                                    <p className="ad-card-location">
                                        <MapPin size={14} /> {ad.location}
                                    </p>
                                </div>

                                <div className="ad-stats-grid">
                                    <div className="ad-stat-item">
                                        <div className="ad-stat-label">Loop Duration</div>
                                        <div className="ad-stat-value">{ad.duration} Seconds</div>
                                    </div>
                                    <div className="ad-stat-item">
                                        <div className="ad-stat-label">Priority Tier</div>
                                        <div className="ad-stat-value">Tier {ad.priority}</div>
                                    </div>
                                </div>

                                <div className="ad-card-actions">
                                    <button
                                        onClick={() => handleToggleStatus(ad)}
                                        className={`btn btn-ad-toggle ${(assetOverrides[ad.title] ? localPlayState[ad.id] : ad.status === 'Active') ? 'btn-outline' : 'btn-primary'}`}
                                    >
                                        {(assetOverrides[ad.title] ? localPlayState[ad.id] : ad.status === 'Active') ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Resume</>}
                                    </button>
                                    <button
                                        className="btn-ad-delete"
                                        onClick={() => setConfirmModal({ isOpen: true, id: ad.id, title: ad.title })}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editAd ? 'Revise Broadcast' : 'Deploy New Broadcast'}
            >
                <form onSubmit={handleSave} style={{ padding: '2rem' }}>
                    <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label>Broadcast Title</label>
                            <input name="title" required placeholder="e.g. Summer Destinations 2026" defaultValue={editAd?.title} />
                        </div>
                        <div className="form-group">
                            <label>Content Type</label>
                            <select name="adType" defaultValue={editAd?.type || 'Image'}>
                                <option value="Image">High-Res Image</option>
                                <option value="Video">UHD Video</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Priority Tier</label>
                            <select name="priority" defaultValue={editAd?.priority || 1}>
                                <option value="1">Standard (Tier 1)</option>
                                <option value="2">Priority (Tier 2)</option>
                                <option value="3">Critical (Tier 3)</option>
                            </select>
                        </div>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label>Content URL / Path</label>
                            <input name="contentUrl" required placeholder="https://assets.airport.com/ads/..." defaultValue={editAd?.contentUrl} />
                        </div>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label>Display Location</label>
                            <input name="displayLocation" required placeholder="e.g. Terminal 1, Gate A12" defaultValue={editAd?.location} />
                        </div>
                        <div className="form-group">
                            <label>Loop Duration (Seconds)</label>
                            <input name="durationSeconds" type="number" defaultValue={editAd?.duration || 15} />
                        </div>
                        <div className="form-group">
                            <label>Initial Status</label>
                            <select name="status">
                                <option value="Active">Operational</option>
                                <option value="Scheduled">Standby</option>
                            </select>
                        </div>
                    </div>
                    <div className="ps-modal-footer" style={{ marginTop: '2rem' }}>
                        <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Deploy to Network</button>
                    </div>
                </form>
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, id: null })}
                title={`Decommission Broadcast?`}
                message={`Are you sure you want to remove "${confirmModal.title}"? This will immediately stop the broadcast across all targeted displays.`}
                type="danger"
                onConfirm={() => handleDelete(confirmModal.id)}
            />
        </div>
    );
};

export default AdsManager;
