import React, { useState, useEffect } from 'react';
import {
    Shield, ShieldAlert, ShieldCheck, Activity, Siren, Video,
    Lock, Unlock, MapPin, Users, AlertTriangle, Bell,
    CheckCircle, XCircle, Search, Power, Info, Phone,
    FileText, Zap, Maximize2, MoreHorizontal, Terminal, FileCheck, Radio, Camera,
    Edit2, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ScatterChart, Scatter, Cell, ZAxis
} from 'recharts';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import './SecurityDashboard.css';

const SecurityEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState(initialData || {});

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div style={{ padding: '1rem' }}>
            {modalType === 'surveillance' && (
                <>
                    <div className="form-group">
                        <label>Location Assignment</label>
                        <input
                            type="text"
                            value={localData.camera_location || ''}
                            onChange={e => handleChange('camera_location', e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Operational Status</label>
                        <select
                            value={localData.status || ''}
                            onChange={e => handleChange('status', e.target.value)}
                        >
                            <option>Online</option>
                            <option>Offline</option>
                            <option>Maintenance</option>
                        </select>
                    </div>
                </>
            )}
            {modalType === 'staff' && (
                <>
                    <div className="form-group">
                        <label>Personnel Name</label>
                        <input
                            type="text"
                            value={localData.name || ''}
                            onChange={e => handleChange('name', e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Sector Assignment</label>
                        <input
                            type="text"
                            value={localData.area_assigned || ''}
                            onChange={e => handleChange('area_assigned', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>Duty Status</label>
                        <select
                            value={localData.status || ''}
                            onChange={e => handleChange('status', e.target.value)}
                        >
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                    </div>
                </>
            )}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button className="btn btn-outline" onClick={onCancel}>ABORT</button>
                <button className="btn btn-primary" onClick={() => onSave(localData)}>COMMIT CHANGES</button>
            </div>
        </div>
    );
};

const SecurityDashboard = ({ initialTab = 'surveillance' }) => {
    const [activeTab, setActiveTab] = useState(initialTab === 'staff' ? 'staff' : initialTab === 'surveillance' ? 'surveillance' : initialTab === 'emergency' ? 'emergency' : 'control');
    const [selectedZone, setSelectedZone] = useState('All Sectors');
    const [systemTime, setSystemTime] = useState(new Date().toLocaleTimeString());
    const [threatLevel, setThreatLevel] = useState('Low');
    const [isLockdownActive, setIsLockdownActive] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('surveillance');
    const [formData, setFormData] = useState({});
    const [selectedItem, setSelectedItem] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    const [emergencyIncidents, setEmergencyIncidents] = useState([]);
    const { subscribe } = useSocket();
    const { info, success, error: notifyError } = useNotification();
    const [responseTeams, setResponseTeams] = useState([]);

    const [tasks, setTasks] = useState([
        { id: 1, text: 'Perimeter Check: Sector 4', completed: true },
        { id: 2, text: 'Inspect Gate B12 Security Seals', completed: false },
        { id: 3, text: 'Staff Briefing: Terminal 1', completed: false },
        { id: 4, text: 'Access Log Audit: Server Room', completed: false },
    ]);
    const [incidents, setIncidents] = useState([]);
    const [cameras, setCameras] = useState([]);
    const [selectedIncident, setSelectedIncident] = useState(null);

    const fetchAllData = async () => {
        try {
            const [camRes, emRes, staffRes] = await Promise.all([
                axios.get('http://localhost:5000/api/resources/surveillance'),
                axios.get('http://localhost:5000/api/resources/emergency'),
                axios.get('http://localhost:5000/api/resources/security-staff')
            ]);

            setCameras((camRes.data || []).map(c => ({
                id: `CAM-${c.id}`,
                name: c.camera_location,
                zone: c.camera_location.includes('Terminal') ? 'Terminal 1' : 'All Sectors',
                status: c.status
            })));

            const emFormatted = (emRes.data || []).map(e => ({
                id: `EM-${e.id}`,
                type: e.case_type,
                location: e.location,
                status: e.status.toLowerCase(),
                team: e.team_assigned,
                severity: e.status === 'Critical' ? 'Critical' : 'Medium',
                time: 'Recently'
            }));
            setEmergencyIncidents(emFormatted.filter(e => e.status !== 'resolved'));
            setIncidents(emFormatted);

            setResponseTeams((staffRes.data || []).map(s => ({
                id: `T-${s.id}`,
                name: s.name,
                type: 'Security',
                status: s.status === 'Active' ? 'on-site' : 'off-duty',
                activity: s.area_assigned ? `Patrolling ${s.area_assigned}` : 'Standby'
            })));
        } catch (err) {
            console.error('Failed to fetch security data:', err);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    useEffect(() => {
        const cleanup1 = subscribe('resource_created_surveillance', fetchAllData);
        const cleanup2 = subscribe('resource_updated_surveillance', fetchAllData);
        const cleanup3 = subscribe('resource_created_emergency', fetchAllData);
        const cleanup4 = subscribe('resource_updated_emergency', fetchAllData);
        const cleanup5 = subscribe('resource_created_security-staff', fetchAllData);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
            if (cleanup5) cleanup5();
        };
    }, [subscribe]);

    const handleEdit = async (type, id) => {
        const numericId = typeof id === 'string' ? id.split('-').pop() : id;
        const resource = type === 'staff' ? 'security-staff' : type;
        try {
            const res = await axios.get(`http://localhost:5000/api/resources/${resource}/${numericId}`);
            setSelectedItem({ ...res.data, displayId: id });
            setFormData(res.data);
            setModalType(type);
            setShowModal(true);
        } catch (err) {
            notifyError('Failed to fetch item details');
        }
    };

    const handleSave = async (updatedData) => {
        const resource = modalType === 'staff' ? 'security-staff' : modalType;
        try {
            await axios.put(`http://localhost:5000/api/resources/${resource}/${updatedData.id}`, updatedData);
            success('Update synchronized across network');
            setShowModal(false);
        } catch (err) {
            notifyError('Update failed. Connection error.');
        }
    };

    const handleDelete = (type, id) => {
        const numericId = typeof id === 'string' ? id.split('-').pop() : id;
        const resource = type === 'staff' ? 'security-staff' : type;
        setConfirmModal({
            isOpen: true,
            title: `Delete ${type.toUpperCase()} Record`,
            message: `Permanently remove ${id} from the central security registry?`,
            type: 'danger',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/resources/${resource}/${numericId}`);
                    success('Record purged from primary database');
                } catch (e) {
                    notifyError('Purge failed');
                }
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    useEffect(() => {
        const timer = setInterval(() => setSystemTime(new Date().toLocaleTimeString()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        setActiveTab(initialTab === 'staff' ? 'staff' : initialTab === 'surveillance' ? 'surveillance' : initialTab === 'emergency' ? 'emergency' : 'control');
    }, [initialTab]);

    const cardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.1, duration: 0.5 }
        })
    };

    const handleAction = (type) => {
        let config = {
            isOpen: true,
            onConfirm: () => { setConfirmModal({ ...confirmModal, isOpen: false }); },
            type: 'warning'
        };

        if (type === 'LOCKDOWN') {
            config = {
                ...config,
                type: 'danger',
                title: 'Confirm Full Terminal Lockdown?',
                message: 'This will seal all gates, disconnect elevators, and notify local law enforcement immediately. This action will be logged globally.',
            };
        } else if (type === 'EVAC') {
            config = {
                ...config,
                type: 'danger',
                title: 'Initiate Emergency Evacuation?',
                message: 'Audible alarms will be triggered across all zones. PA system will switch to emergency broadcast. Fire suppression systems will standby.',
            };
        } else {
            config = {
                ...config,
                type: 'info',
                title: 'Announcement Logged',
                message: 'Internal security broadcast has been updated. Notification sent to all ground staff handhelds.',
            };
        }
        setConfirmModal(config);
    };

    const getSeverityColor = (sev) => {
        switch (sev) {
            case 3: return '#ef4444';
            case 2: return '#f59e0b';
            default: return '#10b981';
        }
    };

    const showOperationalFeedback = (type, title, message) => {
        setConfirmModal({
            isOpen: true,
            type,
            title,
            message,
            onConfirm: () => { setConfirmModal(prev => ({ ...prev, isOpen: false })); }
        });
    };

    const confirmAction = ({ title, message, type, onConfirm }) => {
        setConfirmModal({
            isOpen: true,
            title,
            message,
            type,
            onConfirm: () => {
                onConfirm();
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
            }
        });
    };

    const zones = ['All Sectors', 'Terminal 1', 'Gate B', 'Runway', 'Baggage', 'Hangar'];

    const renderEmergencyView = () => (
        <div className="emergency-crisis-view">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="crisis-banner-premium"
            >
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <Siren size={48} className="triage-critical" />
                        <div>
                            <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900 }}>CRISIS COMMAND ACTIVE</h1>
                            <p style={{ margin: 0, opacity: 0.9, fontWeight: 700 }}>Protocol AIR-24: Terminal-wide Awareness Mode</p>
                        </div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>SYSTEM STATUS</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>OVERRIDE ENABLED</div>
                </div>
            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="glass-card">
                        <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <AlertTriangle color="#ef4444" /> Live Incident Triage
                        </h3>
                        {emergencyIncidents.map(inc => (
                            <div key={inc.id} className="crisis-card-high" style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                            <span className={`triage-indicator triage-${inc.status}`}></span>
                                            <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>{inc.type}</span>
                                        </div>
                                        <div style={{ color: '#64748b', marginTop: '5px', fontWeight: 600 }}>{inc.location}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>ASSIGNED TEAM</div>
                                        <div style={{ fontWeight: 700 }}>{inc.team}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button className="btn btn-primary" style={{ flex: 1 }}>ESCALATE</button>
                                    <button className="btn btn-outline" style={{ flex: 1 }}>MARK RESOLVED</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="emergency-map-placeholder">
                        <MapPin size={48} />
                        <span style={{ position: 'absolute', bottom: '20px', fontWeight: 700 }}>TACTICAL OVERLAY: SECTOR ALPHA THROUGH DELTA</span>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div className="override-panel-sec">
                        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Lock size={18} /> Master Override
                        </h3>
                        <p style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: '5px' }}>Terminal-wide security seal. Biometric authorization required to reverse.</p>
                        <button
                            className={`override-toggle-btn ${isLockdownActive ? 'active' : 'inactive'}`}
                            onClick={() => {
                                confirmAction({
                                    title: isLockdownActive ? 'Lift Terminal Lockdown?' : 'Initiate Master Lockdown?',
                                    message: isLockdownActive ? 'This will restore all access points and normal traffic flow.' : 'All gates, entrances, and exits will be sealed immediately. Staff override disabled.',
                                    type: isLockdownActive ? 'warning' : 'danger',
                                    onConfirm: () => setIsLockdownActive(!isLockdownActive)
                                });
                            }}
                        >
                            {isLockdownActive ? 'LIFT LOCKDOWN' : 'INITIATE LOCKDOWN'}
                        </button>
                    </div>

                    <div className="glass-card">
                        <h3 style={{ margin: '0 0 1.5rem 0' }}>Field Response Units</h3>
                        <div className="response-team-list">
                            {responseTeams.map(team => (
                                <div key={team.id} className="team-card-premium">
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{team.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{team.activity}</div>
                                    </div>
                                    <span className={`team-status-pill ${team.status}`}>
                                        {team.status.replace('-', ' ')}
                                    </span>
                                    <div style={{ display: 'flex', gap: '5px', marginLeft: 'auto' }}>
                                        <button onClick={() => handleEdit('staff', team.id)} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Edit2 size={12} /></button>
                                        <button onClick={() => handleDelete('staff', team.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={12} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderSurveillanceView = () => (
        <div className="surveillance-command-view">
            <motion.div
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="surveillance-toolbar"
            >
                <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '5px' }}>
                    {zones.map(z => (
                        <div
                            key={z}
                            className={`zone-selector-pill ${selectedZone === z ? 'active' : ''}`}
                            onClick={() => setSelectedZone(z)}
                        >
                            {z}
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', color: '#64748b' }}>
                        <div className="camera-status-dot"></div> {cameras.filter(c => c.status === 'Online').length} Active
                    </div>
                </div>
            </motion.div>

            <div className="cctv-full-grid">
                {cameras.filter(c => selectedZone === 'All Sectors' || c.zone === selectedZone).map((cam, i) => (
                    <motion.div
                        key={cam.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`camera-tile-premium ${cam.anomaly ? 'anomaly' : ''}`}
                    >
                        <div className="scan-line"></div>
                        <div className="camera-meta-overlay">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div className={`camera-status-dot ${cam.status !== 'Online' ? 'offline' : ''}`} style={{ background: cam.status === 'Online' ? '#22c55e' : '#f59e0b' }}></div>
                                <span style={{ color: 'white', fontWeight: 700, fontSize: '0.75rem', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{cam.id} // {cam.name}</span>
                            </div>
                            <Maximize2 size={14} color="white" cursor="pointer" />
                        </div>

                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Video size={48} color="rgba(255,255,255,0.1)" />
                        </div>

                        <div className="camera-controls-overlay">
                            <button onClick={() => handleEdit('surveillance', cam.id)} className="btn-cam-control" title="Edit Master Settings"><Edit2 size={14} /></button>
                            <button onClick={() => handleDelete('surveillance', cam.id)} className="btn-cam-control" title="Purge Record"><Trash2 size={14} /></button>
                            <button className="btn-cam-control" title="Snapshot"><Camera size={14} /></button>
                            <button className="btn-cam-control" title="Flag Incident"><ShieldAlert size={14} /></button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );

    const renderControlRoom = () => (
        <main className="security-grid">
            <motion.section
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card" style={{ gridColumn: 'span 1', gridRow: 'span 2' }}
            >
                <div className="card-header-icon">
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Zap size={18} color="#f59e0b" /> Real-time Feed
                    </h3>
                </div>
                <div className="incident-feed">
                    {incidents.map((inc) => (
                        <div key={inc.id} className="incident-item" onClick={() => setSelectedIncident(inc)}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{inc.type}</span>
                                    <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>#{inc.id}</span>
                                </div>
                                <div className="incident-time">{inc.time} • <strong>{inc.status}</strong></div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="glass-card" style={{ gridColumn: 'span 2' }}
            >
                <div className="card-header-icon">
                    <h3 style={{ margin: 0 }}>Infrastructure Health</h3>
                    <Activity size={18} color="var(--primary)" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {[
                        { name: 'CCTV Network', status: 'Online', health: 98 },
                        { name: 'Access Controls', status: 'Online', health: 100 },
                    ].map((sys, i) => (
                        <div key={i} className="health-strip">
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{sys.name}</div>
                            <div className={`health-status ${sys.status === 'Online' ? 'online' : 'offline'}`}></div>
                        </div>
                    ))}
                </div>
            </motion.section>

            <motion.section
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="glass-card" style={{ gridColumn: 'span 1' }}
            >
                <div className="card-header-icon">
                    <h3 style={{ margin: 0 }}>Protocol Hub</h3>
                    <Siren size={18} color="#ef4444" />
                </div>
                <div className="emergency-actions-sec">
                    <button className="btn-emergency primary" onClick={() => handleAction('LOCKDOWN')}><Lock size={18} /> LOCKDOWN</button>
                    <button className="btn-emergency secondary" onClick={() => handleAction('EVAC')}><Siren size={18} /> EVACUATE</button>
                </div>
            </motion.section>
        </main>
    );

    const renderGroundStaffView = () => (
        <div className="staff-ground-view">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="staff-identity-card"
            >
                <div>
                    <h2 style={{ margin: 0 }}>Officer Alex Mercer</h2>
                    <p style={{ margin: '5px 0', opacity: 0.8 }}>Security Specialist</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{systemTime}</div>
                </div>
            </motion.div>

            <div className="staff-action-grid">
                <motion.div
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                    className="staff-task-card"
                >
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileCheck size={18} color="var(--primary)" /> Patrol Manifest
                    </h3>
                    <div style={{ marginTop: '1rem' }}>
                        {tasks.map(task => (
                            <div key={task.id} className="task-item-premium" onClick={() => {
                                setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
                            }}>
                                <div className={`task-checkbox-custom ${task.completed ? 'checked' : ''}`}>
                                    {task.completed && <CheckCircle size={14} />}
                                </div>
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, textDecoration: task.completed ? 'line-through' : 'none' }}>
                                    {task.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );

    return (
        <div className="security-dashboard-premium">
            <header className="control-header" style={{ marginBottom: '1.5rem', background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}>
                <div className="tab-switcher">
                    <button onClick={() => setActiveTab('control')} className={`btn-tactical-mode ${activeTab === 'control' ? 'active' : ''}`}><Shield size={18} /> CONTROL</button>
                    <button onClick={() => setActiveTab('surveillance')} className={`btn-tactical-mode ${activeTab === 'surveillance' ? 'active' : ''}`}><Video size={18} /> SURVEILLANCE</button>
                    <button onClick={() => setActiveTab('staff')} className={`btn-tactical-mode ${activeTab === 'staff' ? 'active' : ''}`}><Users size={18} /> STAFF</button>
                    <button onClick={() => setActiveTab('emergency')} className={`btn-tactical-mode ${activeTab === 'emergency' ? 'active' : ''}`}><Siren size={18} /> EMERGENCY</button>
                </div>
                <div className="system-clock-premium">
                    <Terminal size={14} color="var(--primary)" />
                    <span>DEFCON 5 // {systemTime}</span>
                </div>
            </header>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {activeTab === 'control' && renderControlRoom()}
                    {activeTab === 'surveillance' && renderSurveillanceView()}
                    {activeTab === 'staff' && renderGroundStaffView()}
                    {activeTab === 'emergency' && renderEmergencyView()}
                </motion.div>
            </AnimatePresence>

            <Modal
                isOpen={!!selectedIncident}
                onClose={() => setSelectedIncident(null)}
                title="Incident Detail"
                footer={<button className="btn btn-primary" onClick={() => setSelectedIncident(null)}>Acknowledge</button>}
            >
                {selectedIncident && (
                    <div style={{ padding: '1.5rem' }}>
                        <h2>{selectedIncident.type}</h2>
                        <p>{selectedIncident.location}</p>
                    </div>
                )}
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
            />

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={`Tactical Update: ${modalType.toUpperCase()}`}
            >
                {showModal && (
                    <SecurityEditForm
                        modalType={modalType}
                        initialData={formData}
                        onSave={handleSave}
                        onCancel={() => setShowModal(false)}
                    />
                )}
            </Modal>
        </div>
    );
};

export default SecurityDashboard;
