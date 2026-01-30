import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Plane, Settings, Shield, AlertTriangle, Clock,
    Wind, Activity, Map, Maximize, Ruler,
    CheckCircle2, AlertCircle, Hammer, Info,
    Plus, Search, Navigation, Zap, Calendar,
    ArrowDownRight, ArrowUpRight, ShieldAlert,
    Waves
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import './RunwayManagementDashboard.css';

const RunwayManagementDashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [runways, setRunways] = useState([]);
    const [slots, setSlots] = useState([]);
    const [maintenanceLogs, setMaintenanceLogs] = useState([]);
    const { subscribe, emit, connected } = useSocket();
    const { info, warning, error: notifyError } = useNotification();

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_resources', { resourceType: 'runways' });
        emit('request_flights');
        emit('request_resources', { resourceType: 'maintenance-staff' });
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchData();
        }
    }, [connected, fetchData]);

    // WebSocket Real-time Listeners
    useEffect(() => {
        const cleanup0 = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === 'runways') setRunways(data || []);
            if (resourceType === 'maintenance-staff') setMaintenanceLogs(data.slice(0, 3) || []);
        });

        const cleanup_flights = subscribe('flights_data', (data) => {
            const flightSlots = (data || []).slice(0, 6).map(f => ({
                time: new Date(f.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                flight: f.flight_no,
                type: f.status === 'Arrived' ? 'Landing' : 'Takeoff',
                bay: f.gate || 'TBD',
                status: f.status
            }));
            setSlots(flightSlots);
        });

        const cleanup1 = subscribe('resource_updated_runways', (data) => {
            fetchData();
            info(`Runway ${data.name || data.id} status updated to ${data.status}`);
        });

        return () => {
            if (cleanup0) cleanup0();
            if (cleanup_flights) cleanup_flights();
            if (cleanup1) cleanup1();
        };
    }, [subscribe, fetchData, info]);

    const metrics = [
        { label: 'Asset Fleet', value: runways.length.toString(), icon: <Map size={20} />, status: 'Standard' },
        { label: 'Operational', value: runways.filter(r => r.status === 'Active').length.toString(), icon: <CheckCircle2 size={20} />, color: '#10b981', status: 'Optimal' },
        { label: 'In Maintenance', value: runways.filter(r => r.status === 'Maintenance').length.toString(), icon: <Hammer size={20} />, color: '#f59e0b', status: 'Action' },
        { label: 'Peak Capacity', value: '24 ops/h', icon: <Activity size={20} />, status: 'Measured' }
    ];

    const filteredRunways = runways.filter(r =>
        String(r.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
        String(r.status).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="runway-management-dashboard fade-in">
            {/* Tactical Header */}
            <header className="rm-header">
                <div className="rm-title-group">
                    <div className="rm-icon-badge">
                        <Navigation size={32} />
                    </div>
                    <div>
                        <h1>Runway Command & Airside Control</h1>
                        <p>Real-time terminal infrastructure monitoring and tactical coordination</p>
                    </div>
                </div>
                <div className="rm-header-stats">
                    {metrics.map((m, i) => (
                        <div key={i} className="rm-mini-stat">
                            <div className="ms-icon" style={{ color: m.color || '#3b82f6' }}>{m.icon}</div>
                            <div className="ms-info">
                                <span className="ms-label">{m.label}</span>
                                <span className="ms-value">{m.value}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </header>

            <div className="rm-main-grid">
                {/* Tactical Column Layer 1 */}
                <div className="rm-left-col">
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rm-card"
                    >
                        <div className="card-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Maximize size={18} />
                                <h3>Surface Inventory & Readiness</h3>
                            </div>
                            <div className="rm-search">
                                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} size={16} />
                                <input
                                    type="text"
                                    placeholder="Search sector id..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="rm-table-wrapper">
                            <table className="rm-table">
                                <thead>
                                    <tr>
                                        <th>Runway Delta</th>
                                        <th>Vector Specs</th>
                                        <th>Surface Grade</th>
                                        <th>Load Utilization</th>
                                        <th>Tactical Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRunways.length > 0 ? filteredRunways.map(r => (
                                        <tr key={r.id}>
                                            <td className="rw-id">RW-{r.id}</td>
                                            <td className="rw-dim">
                                                <Ruler size={12} style={{ marginRight: '6px', opacity: 0.5 }} />
                                                {r.length}m x {r.width}m
                                            </td>
                                            <td className="rw-surf">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Waves size={14} style={{ opacity: 0.5 }} />
                                                    {r.surface}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div className="usage-bar">
                                                        <div className="bar-fill" style={{ width: `${r.usage || 0}%` }}></div>
                                                    </div>
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#64748b' }}>{r.usage || 0}%</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`rw-status status-${(r.status || 'Active').toLowerCase()}`}>
                                                    {r.status || 'Active'}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
                                                No active sectors matching query.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="rm-card"
                    >
                        <div className="card-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Calendar size={18} />
                                <h3>Tactical Slot Sequence</h3>
                            </div>
                            <span className="live-badge"><Zap size={10} /> Live Airside Stream</span>
                        </div>
                        <div className="schedule-timeline">
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                                {slots.map((s, i) => (
                                    <div key={i} className={`slot-item ${s.type.toLowerCase()}`}>
                                        <div className="slot-icon">
                                            {s.type === 'Takeoff' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                                        </div>
                                        <div className="slot-details">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span className="flight-no">{s.flight}</span>
                                                <span className="slot-time">{s.time}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span className="bay-info">Sector {s.bay}</span>
                                                <span className={`slot-type-badge ${s.type.toLowerCase()}`}>{s.type}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.section>
                </div>

                {/* Tactical Column Layer 2 */}
                <div className="rm-right-col">
                    <motion.section
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="rm-card"
                    >
                        <div className="card-header" style={{ borderBottom: '1px solid rgba(59, 130, 246, 0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Shield size={18} color="#3b82f6" />
                                <h3>Operational Audits</h3>
                            </div>
                        </div>
                        <div className="compliance-list" style={{ padding: '2rem' }}>
                            {[
                                { icon: <CheckCircle2 size={16} />, title: 'PAPI Logic Scan', state: 'Verified', color: '#10b981' },
                                { icon: <CheckCircle2 size={16} />, title: 'FOD Debris Sweep', state: 'Clear', color: '#10b981' },
                                { icon: <Wind size={16} />, title: 'Vector Vitals', state: '12 kts WNW', color: '#3b82f6' },
                                { icon: <AlertTriangle size={16} />, title: 'Visibility Index', state: '2.5km Alert', color: '#f59e0b' }
                            ].map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ color: item.color }}>{item.icon}</div>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.title}</span>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: item.color }}>{item.state}</span>
                                </div>
                            ))}
                        </div>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="rm-card"
                    >
                        <div className="card-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Hammer size={18} />
                                <h3>Technical Log</h3>
                            </div>
                        </div>
                        <div className="maint-logs" style={{ padding: '1.5rem' }}>
                            {maintenanceLogs.length > 0 ? maintenanceLogs.map(log => (
                                <div key={log.id} style={{ padding: '1rem', background: '#0f172a', borderRadius: '1rem', marginBottom: '0.75rem', borderLeft: `4px solid ${log.priority === 'High' ? '#ef4444' : '#f59e0b'}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 800 }}>#T-LOG-{log.id}</span>
                                        <span style={{ fontSize: '0.7rem', color: log.priority === 'High' ? '#ef4444' : '#f59e0b', fontWeight: 900, textTransform: 'uppercase' }}>{log.priority}</span>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{log.task || 'Hydraulic Check'}</div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, marginTop: '4px' }}>Sector RW-02 • {log.name || 'Staff-01'}</div>
                                </div>
                            )) : (
                                <div style={{ textAlign: 'center', padding: '1rem', opacity: 0.4, fontSize: '0.85rem' }}>No pending maintenance tasks.</div>
                            )}
                        </div>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="rm-card emergency-card"
                        style={{ border: '1px solid rgba(239, 68, 68, 0.3)', background: 'linear-gradient(135deg, #1e293b 0%, #450a0a 100%)' }}
                    >
                        <div className="card-header" style={{ background: 'transparent', borderBottom: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#f87171' }}>
                                <ShieldAlert size={20} />
                                <h3 style={{ color: '#f87171' }}>Airside Crisis Deck</h3>
                            </div>
                        </div>
                        <div className="emergency-actions">
                            <button className="btn-emergency danger" style={{ width: '100%', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>RW SECURE LOCKOUT</span>
                                <AlertCircle size={18} />
                            </button>
                            <button className="btn-emergency warning" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#3b82f620', border: '1px solid #3b82f650', color: '#60a5fa' }}>
                                <span>ACTIVATE ARFF SQUAD</span>
                                <Activity size={18} />
                            </button>
                        </div>
                        <div className="emergency-broadcast" style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Info size={14} />
                            SYSTEM READY • PRTC ALPHA ACTIVE
                        </div>
                    </motion.section>
                </div>
            </div>
        </div>
    );
};

export default RunwayManagementDashboard;
