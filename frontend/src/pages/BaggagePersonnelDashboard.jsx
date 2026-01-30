import React, { useState, useEffect } from 'react';
import {
    Users, Briefcase, Clock, MapPin, Phone,
    CheckCircle2, AlertTriangle, ShieldCheck,
    TrendingUp, ArrowRight, Package, Truck,
    ClipboardList, Info, Search, Hammer,
    Activity, ShieldAlert, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import './BaggagePersonnelDashboard.css';

const BaggagePersonnelDashboard = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [personnel, setPersonnel] = useState([]);
    const { subscribe } = useSocket();
    const { info } = useNotification();

    const fetchPersonnel = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/resources/baggage-staff');
            setPersonnel(res.data || []);
        } catch (e) {
            console.error('Failed to fetch personnel');
        }
    };

    useEffect(() => {
        fetchPersonnel();
    }, []);

    useEffect(() => {
        const cleanup1 = subscribe('resource_created_baggage-staff', () => fetchPersonnel());
        const cleanup2 = subscribe('resource_updated_baggage-staff', (data) => {
            fetchPersonnel();
            info(`Staff member ${data.name || data.id} updated.`);
        });
        const cleanup3 = subscribe('resource_deleted_baggage-staff', () => fetchPersonnel());

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
        };
    }, [subscribe, info]);

    const responsibilities = [
        { icon: <Package size={20} />, title: 'Loading & Unloading', desc: 'Secure transfer of baggage to and from aircraft compartments.' },
        { icon: <ClipboardList size={20} />, title: 'Verification', desc: 'Strict weight checks and tag matching for every piece of luggage.' },
        { icon: <ShieldCheck size={20} />, title: 'Safety Compliance', desc: 'Adherence to handling guidelines to prevent damage and injury.' },
        { icon: <Users size={20} />, title: 'Coordination', desc: 'Seamless communication with ground operations and flight crew.' },
    ];

    const workflowSteps = [
        { icon: <MapPin size={18} />, title: 'Reception', desc: 'Receive from Check-in' },
        { icon: <Hammer size={18} />, title: 'Sorting', desc: 'Sort by Flight/Route' },
        { icon: <Truck size={18} />, title: 'Loading', desc: 'Secure Load to Plane' },
        { icon: <Activity size={18} />, title: 'Updating', desc: 'System Status Sync' },
    ];

    const metrics = [
        { label: 'Baggage / Shift', value: '450+', icon: <Package size={20} /> },
        { label: 'On-Time Rate', value: '99.8%', icon: <Clock size={20} /> },
        { label: 'Personnel', value: personnel.length.toString(), icon: <Users size={20} /> },
    ];

    const filteredPersonnel = personnel.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.area && p.area.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="baggage-personnel-dashboard fade-in">
            <header className="bp-header">
                <div className="bp-title-group">
                    <div className="bp-icon-badge">
                        <Briefcase size={32} />
                    </div>
                    <div>
                        <h1>Logistics Personnel</h1>
                        <p>Baggage Handling & Tactical Ground Operations</p>
                    </div>
                </div>
                <div className="bp-header-stats">
                    {metrics.map((m, i) => (
                        <div key={i} className="bp-mini-stat">
                            <div className="ms-icon" style={{ color: '#3b82f6' }}>{m.icon}</div>
                            <div className="ms-info">
                                <span className="ms-label" style={{ color: '#64748b' }}>{m.label}</span>
                                <span className="ms-value" style={{ fontWeight: 800 }}>{m.value}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </header>

            <div className="bp-main-grid">
                <div className="bp-left-col">
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bp-card"
                    >
                        <div className="card-header">
                            <h3><Users size={20} /> Personnel Registry</h3>
                            <div className="bp-search">
                                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} size={16} />
                                <input
                                    type="text"
                                    placeholder="Search logistics staff..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="bp-table-wrapper">
                            <table className="bp-table">
                                <thead>
                                    <tr>
                                        <th>Staff ID</th>
                                        <th>Name</th>
                                        <th>Shift Block</th>
                                        <th>Operational Area</th>
                                        <th>Contact</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPersonnel.length > 0 ? filteredPersonnel.map(p => (
                                        <tr key={p.id}>
                                            <td className="p-id">#LH-{p.id}</td>
                                            <td className="p-name">{p.name}</td>
                                            <td>{p.shift}</td>
                                            <td>
                                                <span className={`p-area area-${(p.area || 'Terminal').toLowerCase()}`}>
                                                    {p.area || 'Terminal'}
                                                </span>
                                            </td>
                                            <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                                                <Phone size={12} style={{ verticalAlign: '-2px', marginRight: '6px' }} /> {p.contact || 'EXT-000'}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
                                                No logistics personnel identified for this sector.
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
                        className="bp-card"
                    >
                        <div className="card-header">
                            <h3><Zap size={20} /> Strategic Workflow</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', padding: '2rem' }}>
                            {workflowSteps.map((s, i) => (
                                <div key={i} style={{ textAlign: 'center', position: 'relative' }}>
                                    <div className="step-circle" style={{ margin: '0 auto 1rem' }}>{s.icon}</div>
                                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{s.title}</div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{s.desc}</div>
                                </div>
                            ))}
                        </div>
                    </motion.section>
                </div>

                <div className="bp-right-col">
                    <motion.section
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bp-card"
                    >
                        <div className="card-header">
                            <h3><ClipboardList size={20} /> Performance Standards</h3>
                        </div>
                        <div className="responsibilities-grid">
                            {responsibilities.map((r, i) => (
                                <div key={i} className="resp-item">
                                    <div className="resp-icon-cell">{r.icon}</div>
                                    <div className="resp-text">
                                        <h4>{r.title}</h4>
                                        <p>{r.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bp-card"
                        style={{ background: '#0f172a', color: 'white', border: 'none' }}
                    >
                        <div className="card-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                            <h3 style={{ color: 'white' }}><ShieldAlert size={20} /> Safety Protocols</h3>
                        </div>
                        <div style={{ padding: '2rem' }}>
                            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '1.5rem' }}>
                                <div style={{ color: '#ef4444', fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '8px' }}>Critical Compliance</div>
                                <div style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>Usage of industrial-grade PPE and high-visibility gear is mandatory in all active sorting and ramp zones.</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <CheckCircle2 size={16} color="#10b981" />
                                    <span style={{ fontSize: '0.85rem' }}>Verified Lifting Patterns</span>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <CheckCircle2 size={16} color="#10b981" />
                                    <span style={{ fontSize: '0.85rem' }}>Ramp Safety Clearance</span>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <CheckCircle2 size={16} color="#10b981" />
                                    <span style={{ fontSize: '0.85rem' }}>Secure Cargo Latches</span>
                                </div>
                            </div>
                        </div>
                    </motion.section>
                </div>
            </div>
        </div>
    );
};

export default BaggagePersonnelDashboard;
