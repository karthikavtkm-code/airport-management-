import React, { useState, useEffect, useCallback } from 'react';
import {
    Camera, Video, Shield, ShieldAlert, Activity, Clock,
    Search, Filter, Maximize2, MoreHorizontal, AlertTriangle,
    Bell, CheckCircle, XCircle, Users, ExternalLink,
    Zap, Terminal, RefreshCw, Eye, Info, Trash2, Edit2, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import './SurveillanceDashboard.css';

const SurveillanceDashboard = () => {
    const { subscribe } = useSocket();
    const { info, success, error: notifyError } = useNotification();

    // -- State --
    const [cameras, setCameras] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [timeline, setTimeline] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSector, setSelectedSector] = useState('All Sectors');
    const [searchQuery, setSearchQuery] = useState('');
    const [severityFilter, setSeverityFilter] = useState('All');
    const [systemTime, setSystemTime] = useState(new Date());
    const [lastSync, setLastSync] = useState(new Date());

    // -- Modal State --
    const [modal, setModal] = useState({ isOpen: false, type: 'ADD', data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', type: 'warning', onConfirm: () => { } });

    // -- Data Fetching --
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [camRes, alertRes] = await Promise.all([
                axios.get('http://localhost:5000/api/resources/surveillance'),
                axios.get('http://localhost:5000/api/resources/emergency') // Using emergency as proxy for alerts
            ]);

            setCameras(camRes.data || []);

            // Map emergency to alerts
            const mappedAlerts = (alertRes.data || []).map(a => ({
                id: a.id,
                type: a.case_type,
                location: a.location,
                severity: a.status === 'Critical' ? 'High' : (a.status === 'Open' ? 'Medium' : 'Low'),
                timestamp: a.created_at || new Date().toISOString(),
                status: a.status
            })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setAlerts(mappedAlerts);

            // Timeline - mix of events
            const mixedTimeline = [
                ...mappedAlerts.map(a => ({ ...a, eventType: 'alert' })),
                { id: 'sys-1', type: 'System Boot', location: 'Control Center', severity: 'Low', timestamp: new Date(Date.now() - 3600000).toISOString(), eventType: 'system' },
                { id: 'sys-2', type: 'Database Sync', location: 'Server Hub', severity: 'Low', timestamp: new Date(Date.now() - 1800000).toISOString(), eventType: 'system' }
            ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            setTimeline(mixedTimeline);
            setLastSync(new Date());
            setLoading(false);
        } catch (err) {
            console.error('Fetch error:', err);
            notifyError('Failed to synchronize with control center.');
            setLoading(false);
        }
    }, [notifyError]);

    // -- Lifecycle & WebSocket --
    useEffect(() => {
        fetchData();
        const timer = setInterval(() => setSystemTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [fetchData]);

    useEffect(() => {
        const h1 = subscribe('resource_created_surveillance', fetchData);
        const h2 = subscribe('resource_updated_surveillance', fetchData);
        const h3 = subscribe('resource_deleted_surveillance', fetchData);
        const h4 = subscribe('resource_created_emergency', fetchData);
        const h5 = subscribe('resource_updated_emergency', fetchData);

        return () => {
            if (h1) h1(); if (h2) h2(); if (h3) h3(); if (h4) h4(); if (h5) h5();
        };
    }, [subscribe, fetchData]);

    // -- Handlers --
    const handleAdd = () => {
        setModal({ isOpen: true, type: 'ADD', data: { camera_location: '', status: 'Active', last_check: new Date().toISOString().split('T')[0] } });
    };

    const handleEdit = (camera) => {
        setModal({ isOpen: true, type: 'EDIT', data: { ...camera } });
    };

    const handleDelete = (camera) => {
        setConfirmModal({
            isOpen: true,
            title: 'Decommission Camera?',
            message: `Are you sure you want to remove ${camera.camera_location} (#${camera.id}) from the active grid? This action is permanent.`,
            type: 'danger',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/resources/surveillance/${camera.id}`);
                    success('Camera decommissioned successfully.');
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (err) {
                    notifyError('Failed to remove camera.');
                }
            }
        });
    };

    const handleModalSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = modal.data;
            if (modal.type === 'ADD') {
                await axios.post('http://localhost:5000/api/resources/surveillance', payload);
                success('New surveillance node registered.');
            } else {
                await axios.put(`http://localhost:5000/api/resources/surveillance/${payload.id}`, payload);
                success('Surveillance node updated.');
            }
            setModal({ isOpen: false, type: 'ADD', data: null });
        } catch (err) {
            notifyError('Operation failed.');
        }
    };

    // -- Filtering --
    const filteredCameras = cameras.filter(cam => {
        const matchesSector = selectedSector === 'All Sectors' || cam.camera_location.includes(selectedSector);
        const matchesSearch = cam.camera_location.toLowerCase().includes(searchQuery.toLowerCase()) || cam.id.toString().includes(searchQuery);
        return matchesSector && matchesSearch;
    });

    const filteredAlerts = alerts.filter(alert => {
        const matchesSeverity = severityFilter === 'All' || alert.severity === severityFilter;
        return matchesSeverity;
    });

    // -- Comps --
    const sectors = ['All Sectors', 'Terminal 1', 'Gate B', 'Runway', 'Baggage', 'Hangar'];

    const activeCount = cameras.filter(c => c.status === 'Active' || c.status === 'Online').length;
    const offlineCount = cameras.length - activeCount;
    const criticalAlerts = alerts.filter(a => a.severity === 'High').length;
    const suspCount = alerts.length; // Mock for suspicious detections
    const healthPercent = cameras.length > 0 ? Math.round((activeCount / cameras.length) * 100) : 100;

    return (
        <div className="surveillance-dashboard">
            {/* Header / Search Area */}
            <div className="surv-header">
                <div>
                    <h1>Surveillance Command Center</h1>
                    <p className="subtitle">Real-time multispectral monitoring system // Terminal A-Z</p>
                </div>
                <div className="surv-controls">
                    <div className="search-box-premium">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search Camera ID or Location..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button className="btn-action-premium" onClick={handleAdd}>
                        <Plus size={18} />
                        <span>Register Node</span>
                    </button>
                    <div className="clock-system">
                        <Terminal size={14} />
                        <span>SYNC: {systemTime.toLocaleTimeString()}</span>
                    </div>
                </div>
            </div>

            {/* KPI Section */}
            <div className="kpi-grid-surv">
                <KPICard title="Active Nodes" value={activeCount} icon={<Video color="#10b981" />} trend="+2.4%" />
                <KPICard title="Offline Nodes" value={offlineCount} icon={<Eye color="#ef4444" />} status={offlineCount > 0 ? 'warning' : 'good'} />
                <KPICard title="Live Alerts" value={alerts.length} icon={<Bell color="#f59e0b" />} trend="Active Now" />
                <KPICard title="Suspicious Activity" value={suspCount} icon={<ShieldAlert color="#ef4444" />} status={suspCount > 0 ? 'alert' : 'good'} />
                <KPICard title="System Health" value={`${healthPercent}%`} icon={<Activity color="#0ea5e9" />} />
                <KPICard title="Last Sync" value={lastSync.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} icon={<RefreshCw color="#64748b" />} />
            </div>

            {/* Sector Tabs */}
            <div className="sector-tabs-wrap">
                <div className="tabs-list">
                    {sectors.map(s => (
                        <button
                            key={s}
                            className={`tab-btn ${selectedSector === s ? 'active' : ''}`}
                            onClick={() => setSelectedSector(s)}
                        >
                            {s}
                        </button>
                    ))}
                </div>
                <div className="filter-dropdown">
                    <Filter size={14} />
                    <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
                        <option value="All">All Severities</option>
                        <option value="High">Critical Only</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="surv-main-content">
                {/* Left: Camera Grid */}
                <div className="camera-grid-section">
                    <div className="section-title-surv">
                        <Zap size={16} />
                        <span>Live Visual Grid</span>
                        <div className="live-indicator-surv">● LIVE</div>
                    </div>

                    <div className="camera-grid-scroll">
                        {loading ? (
                            <div className="loading-state-surv">
                                <RefreshCw className="spin" size={48} />
                                <p>Initializing visual streams...</p>
                            </div>
                        ) : filteredCameras.length > 0 ? (
                            <div className="cctv-grid">
                                {filteredCameras.map((cam, i) => (
                                    <CameraTile
                                        key={cam.id}
                                        cam={cam}
                                        onEdit={() => handleEdit(cam)}
                                        onDelete={() => handleDelete(cam)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state-surv">
                                <Search size={48} opacity={0.3} />
                                <h3>No active streams found</h3>
                                <p>Adjust your filters or add a new surveillance node.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Alerts & Timeline */}
                <div className="surv-sidebar">
                    {/* Alerts List */}
                    <div className="glass-panel-surv alerts-panel">
                        <div className="panel-header-surv">
                            <h3>Live Alerts</h3>
                            <span className="count-badge">{filteredAlerts.length}</span>
                        </div>
                        <div className="alerts-list-scroll">
                            {filteredAlerts.length > 0 ? filteredAlerts.map(alert => (
                                <div key={alert.id} className={`alert-card-surv ${alert.severity.toLowerCase()}`}>
                                    <div className="alert-meta-top">
                                        <span className={`severity-badge ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                                        <span className="alert-time">{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div className="alert-body">
                                        <div className="alert-type">{alert.type}</div>
                                        <div className="alert-loc">{alert.location}</div>
                                    </div>
                                    <div className="alert-actions">
                                        <button className="btn-solve">ACKNOWLEDGE</button>
                                        <button className="btn-view"><ExternalLink size={12} /></button>
                                    </div>
                                </div>
                            )) : (
                                <div className="clear-status">
                                    <CheckCircle size={32} color="#10b981" />
                                    <p>No active threats detected</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="glass-panel-surv timeline-panel">
                        <div className="panel-header-surv">
                            <h3>Incident Timeline</h3>
                        </div>
                        <div className="timeline-list-scroll">
                            {timeline.map((item, i) => (
                                <div key={item.id} className="timeline-node">
                                    <div className="timeline-marker">
                                        <div className={`dot ${item.severity?.toLowerCase() || 'low'}`}></div>
                                        {i < timeline.length - 1 && <div className="line"></div>}
                                    </div>
                                    <div className="timeline-content">
                                        <div className="time">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        <div className="title">{item.type}</div>
                                        <div className="detail">{item.location}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <Modal
                isOpen={modal.isOpen}
                onClose={() => setModal({ ...modal, isOpen: false })}
                title={modal.type === 'ADD' ? 'Register New Node' : 'Edit Surveillance Node'}
            >
                <form className="surv-form" onSubmit={handleModalSubmit}>
                    <div className="form-group">
                        <label>Camera Location / ID</label>
                        <input
                            required
                            type="text"
                            value={modal.data?.camera_location || ''}
                            onChange={e => setModal({ ...modal, data: { ...modal.data, camera_location: e.target.value } })}
                            placeholder="e.g. Gate B12 Security Terminal"
                        />
                    </div>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label>Status</label>
                            <select
                                value={modal.data?.status || 'Active'}
                                onChange={e => setModal({ ...modal, data: { ...modal.data, status: e.target.value } })}
                            >
                                <option value="Active">Operational</option>
                                <option value="Offline">Decommissioned</option>
                                <option value="Maintenance">Maintenance</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Last Inspection</label>
                            <input
                                type="date"
                                value={modal.data?.last_check || ''}
                                onChange={e => setModal({ ...modal, data: { ...modal.data, last_check: e.target.value } })}
                            />
                        </div>
                    </div>
                    <div className="modal-footer-lux">
                        <button type="button" className="btn-cancel" onClick={() => setModal({ ...modal, isOpen: false })}>ABORT</button>
                        <button type="submit" className="btn-commit">COMMIT REGISTRATION</button>
                    </div>
                </form>
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
            />
        </div>
    );
};

// -- Support Components --

const KPICard = ({ title, value, icon, trend, status }) => (
    <div className={`kpi-card-surv ${status || ''}`}>
        <div className="kpi-header">
            <div className="kpi-icon">{icon}</div>
            {trend && <span className="kpi-trend">{trend}</span>}
        </div>
        <div className="kpi-body">
            <span className="kpi-value">{value}</span>
            <span className="kpi-title">{title}</span>
        </div>
    </div>
);

const CameraTile = ({ cam, onEdit, onDelete }) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`camera-item ${cam.status.toLowerCase() !== 'active' && cam.status.toLowerCase() !== 'online' ? 'offline' : ''}`}
    >
        <div className="cam-feed-header">
            <div className="cam-id">CAM-{cam.id.toString().padStart(4, '0')}</div>
            <div className="cam-status">
                <div className="status-dot"></div>
                {cam.status}
            </div>
        </div>

        <div className="cam-video-placeholder">
            <div className="scanline"></div>
            <div className="noise-bg"></div>
            <div className="centered-icon">
                <Video size={32} opacity={0.1} />
            </div>

            <div className="cam-overlay-bottom">
                <span className="location">{cam.camera_location}</span>
                <span className="rec-badge">● REC</span>
            </div>
        </div>

        <div className="cam-actions-footer">
            <button className="cam-btn" onClick={onEdit}><Edit2 size={12} /></button>
            <button className="cam-btn" onClick={onDelete}><Trash2 size={12} /></button>
            <button className="cam-btn main"><Maximize2 size={12} /></button>
            <button className="cam-btn"><MoreHorizontal size={12} /></button>
        </div>
    </motion.div>
);

export default SurveillanceDashboard;
