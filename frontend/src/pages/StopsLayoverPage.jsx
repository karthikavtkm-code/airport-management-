import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Clock, Search, AlertTriangle, ArrowRight, RefreshCw,
    ArrowDownRight, ArrowUpRight, Timer, Users, MapPin,
    Link, Info, ShieldAlert, Zap, CheckCircle, X, ChevronRight, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '../components/Modal';
import './StopsLayoverPage.css';

const StopsLayoverPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [connections, setConnections] = useState([]);
    const [selectedConnection, setSelectedConnection] = useState(null);
    const [showManifest, setShowManifest] = useState(false);

    const [stats, setStats] = useState({
        total_pax: 452,
        tight_connections: 12,
        critical_misses: 2,
        avg_layover: '2h 15m'
    });

    // Mock data for layover connections
    useEffect(() => {
        const mockConnections = [
            {
                id: 1,
                incoming_flight: 'BA-249',
                from: 'London (LHR)',
                arrival_time: '14:30',
                layover_duration: '45m',
                outgoing_flight: 'AA-102',
                next_gate: 'B12',
                status: 'Tight',
                pax_count: 54,
                manifest: [
                    { name: 'John Doe', seat: '12A', class: 'Business', bag_id: 'BA-4491' },
                    { name: 'Jane Smith', seat: '14C', class: 'Economy', bag_id: 'BA-4492' },
                    { name: 'Robert Brown', seat: '04F', class: 'First', bag_id: 'BA-4493' }
                ]
            },
            {
                id: 2,
                incoming_flight: 'LH-402',
                from: 'Frankfurt (FRA)',
                arrival_time: '15:15',
                layover_duration: '3h 20m',
                outgoing_flight: 'UA-991',
                next_gate: 'C04',
                status: 'Safe',
                pax_count: 128,
                manifest: [
                    { name: 'Alice Wong', seat: '22B', class: 'Economy', bag_id: 'LH-1102' },
                    { name: 'David Lee', seat: '08D', class: 'Business', bag_id: 'LH-1103' }
                ]
            },
            {
                id: 3,
                incoming_flight: 'AF-012',
                from: 'Paris (CDG)',
                arrival_time: '13:00',
                layover_duration: '15m',
                outgoing_flight: 'DL-44',
                next_gate: 'A09',
                status: 'Risk of miss',
                pax_count: 12,
                manifest: [
                    { name: 'Marc Dupont', seat: '01A', class: 'First', bag_id: 'AF-9901' }
                ]
            },
            {
                id: 4,
                incoming_flight: 'EK-201',
                from: 'Dubai (DXB)',
                arrival_time: '16:00',
                layover_duration: '1h 10m',
                outgoing_flight: 'BA-11',
                next_gate: 'E02',
                status: 'Tight',
                pax_count: 89,
                manifest: [
                    { name: 'Omar Al-Sayed', seat: '10C', class: 'Business', bag_id: 'EK-5521' }
                ]
            }
        ];

        setConnections(mockConnections);
        setLoading(false);
    }, []);

    const getStatusTag = (status) => {
        if (status === 'Safe') return <span className="status-tag status-safe"><CheckCircle size={14} /> Safe</span>;
        if (status === 'Tight') return <span className="status-tag status-tight"><AlertTriangle size={14} /> Tight Layover</span>;
        return <span className="status-tag status-missed"><ShieldAlert size={14} /> High Risk</span>;
    };

    const getDurationColor = (duration) => {
        const mins = parseInt(duration);
        if (mins < 30) return '#ef4444';
        if (mins < 60) return '#f59e0b';
        return '#10b981';
    };

    const openManifest = (connection) => {
        setSelectedConnection(connection);
        setShowManifest(true);
    };

    const filteredConnections = connections.filter(c =>
        c.incoming_flight.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.outgoing_flight.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.from.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="premium-layover-page">
            <header className="layover-header">
                <div className="layover-title">
                    <h1>In-Transit Command</h1>
                    <p>Managing structural layovers and passenger transfer intelligence</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium">
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: '#f59e0b', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#b45309' }}>LAYOVER RADAR ACTIVE</span>
                    </div>
                </div>
            </header>

            <div className="layover-kpi-grid">
                <div className="layover-kpi-card">
                    <div className="kpi-icon-amber"><Users size={24} /></div>
                    <div className="kpi-data"><h3>In-Transit Pax</h3><p className="val">{stats.total_pax}</p></div>
                </div>
                <div className="layover-kpi-card">
                    <div className="kpi-icon-amber"><AlertTriangle size={24} /></div>
                    <div className="kpi-data"><h3>Tight Connections</h3><p className="val">{stats.tight_connections}</p></div>
                </div>
                <div className="layover-kpi-card">
                    <div className="kpi-icon-amber"><Clock size={24} /></div>
                    <div className="kpi-data"><h3>Avg Stay</h3><p className="val">{stats.avg_layover}</p></div>
                </div>
                <div className="layover-kpi-card">
                    <div className="kpi-icon-amber"><Link size={24} /></div>
                    <div className="kpi-data"><h3>Network Yield</h3><p className="val">94%</p></div>
                </div>
            </div>

            <div className="layover-table-wrap">
                <div className="layover-table-controls">
                    <div className="layover-search-box">
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#b45309', opacity: 0.5 }} size={18} />
                        <input
                            placeholder="Find connection manifest by flight ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn-action"><RefreshCw size={18} /></button>
                        <button className="btn-action"><Zap size={18} /></button>
                    </div>
                </div>

                <table className="connection-table">
                    <thead>
                        <tr>
                            <th>Incoming / Origin</th>
                            <th>Timing</th>
                            <th>Layover Flow</th>
                            <th>Destination</th>
                            <th>Outgoing / Gate</th>
                            <th>Status Matrix</th>
                            <th style={{ textAlign: 'right' }}>Intelligence</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {filteredConnections.map(c => (
                                <motion.tr
                                    key={c.id}
                                    className="connection-row"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    layout
                                >
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span className="flight-pill">{c.incoming_flight}</span>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>{c.from}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>{c.arrival_time}</span>
                                            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#94a3b8' }}>Arrival</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0 1rem' }}>
                                            <div className="visual-connector"></div>
                                            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'center' }}>
                                                <span style={{ fontWeight: 800, color: getDurationColor(c.layover_duration), fontSize: '1rem' }}>{c.layover_duration}</span>
                                                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>Transition</span>
                                            </div>
                                            <div className="visual-connector"></div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <ArrowRight size={14} color="#94a3b8" />
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>HUB HUB</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span className="flight-pill" style={{ background: '#fefbeb', borderColor: '#fde68a' }}>{c.outgoing_flight}</span>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#b45309', marginTop: '4px' }}>Gate {c.next_gate}</span>
                                        </div>
                                    </td>
                                    <td>{getStatusTag(c.status)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                            <button
                                                className="btn-action pax"
                                                onClick={() => openManifest(c)}
                                            >
                                                {c.pax_count} PAX
                                            </button>
                                            <button
                                                className="btn-action"
                                                onClick={() => openManifest(c)}
                                            >
                                                <Info size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            <div className="layover-widgets">
                <div className="widget-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <Timer size={20} color="#f59e0b" />
                        <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Critical Connection Countdown</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div className="countdown-tile">
                            <span>AA-102 (Gate B12)</span>
                            <div className="countdown-timer">00:44:12</div>
                            <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>Closing Soon</span>
                        </div>
                        <div className="countdown-tile" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                            <span>DL-44 (Gate A09)</span>
                            <div className="countdown-timer">00:14:55</div>
                            <span style={{ fontSize: '0.7rem', opacity: 0.8, fontWeight: 800 }}>BOARDING FINAL CALL</span>
                        </div>
                    </div>
                </div>

                <div className="widget-card" style={{ background: '#fffcf0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <ShieldAlert size={20} color="#dc2626" />
                        <h3 style={{ margin: 0, fontSize: '1.125rem', color: '#991b1b' }}>Resource Alert</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'white', borderRadius: '1rem', borderLeft: '4px solid #ef4444' }}>
                            <p style={{ margin: 0, fontSize: '0.8125rem', fontWeight: 700, color: '#1e293b' }}>Gate Congestion Alert</p>
                            <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#64748b' }}>Terminal B crossing high-density threshold. Deploy additional transfer guides.</p>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showManifest}
                onClose={() => setShowManifest(false)}
                title={`Transit Intelligence: ${selectedConnection?.incoming_flight} → ${selectedConnection?.outgoing_flight}`}
                footer={
                    <button className="btn btn-primary" onClick={() => setShowManifest(false)}>Close Intelligence Desk</button>
                }
            >
                {selectedConnection && (
                    <div className="transit-modal-content" style={{ padding: '1.5rem' }}>
                        <div className="transit-header-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Layover Window</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: getDurationColor(selectedConnection.layover_duration) }}>{selectedConnection.layover_duration}</div>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Target Gate</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#1e293b' }}>{selectedConnection.next_gate}</div>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Passenger Load</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#1e293b' }}>{selectedConnection.pax_count}</div>
                            </div>
                        </div>

                        <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Users size={18} /> Transfer Manifest
                        </h4>
                        <div className="pax-scroller" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ position: 'sticky', top: 0, background: 'white' }}>
                                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', color: '#64748b' }}>PASSENGER NAME</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', color: '#64748b' }}>SEAT</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', color: '#64748b' }}>CLASS</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', color: '#64748b' }}>BAGGAGE ID</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedConnection.manifest?.map((pax, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                                            <td style={{ padding: '0.75rem', fontSize: '0.85rem', fontWeight: 700 }}>{pax.name}</td>
                                            <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>{pax.seat}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: pax.class === 'Business' ? '#8b5cf6' : (pax.class === 'First' ? '#f59e0b' : '#3b82f6') }}>
                                                    {pax.class}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#64748b', fontFamily: 'monospace' }}>{pax.bag_id}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default StopsLayoverPage;
