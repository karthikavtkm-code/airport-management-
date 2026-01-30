import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserCheck, UserMinus, GraduationCap, Plus, Search, Edit2, Trash2, Info, Plane, Award } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';
import { motion, AnimatePresence } from 'framer-motion';
import './PilotsPage.css';

const PilotEditForm = ({ modalType, initialData, flights, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        name: '',
        license_no: '',
        age: '',
        experience_years: '',
        qualification: '',
        status: 'Off Duty',
        assigned_flight_id: '',
        ...initialData
    });

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(localData);
    };

    return (
        <form id="pilotForm" onSubmit={handleSubmit}>
            <div className="form-grid">
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        required
                        value={localData.name || ''}
                        onChange={e => handleChange('name', e.target.value)}
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label>License No.</label>
                    <input
                        required
                        value={localData.license_no || ''}
                        onChange={e => handleChange('license_no', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Age</label>
                    <input
                        type="number"
                        required
                        value={localData.age || ''}
                        onChange={e => handleChange('age', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Experience (Yrs)</label>
                    <input
                        type="number"
                        required
                        value={localData.experience_years || ''}
                        onChange={e => handleChange('experience_years', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Qualification (Aircraft Types)</label>
                    <input
                        placeholder="e.g. A320, B777"
                        value={localData.qualification || ''}
                        onChange={e => handleChange('qualification', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Status</label>
                    <select
                        value={localData.status || 'Off Duty'}
                        onChange={e => handleChange('status', e.target.value)}
                    >
                        <option value="On Duty">On Duty</option>
                        <option value="Off Duty">Off Duty</option>
                        <option value="In Training">In Training</option>
                        <option value="Standby">Standby</option>
                    </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Assigned Flight</label>
                    <select
                        value={localData.assigned_flight_id || ''}
                        onChange={e => handleChange('assigned_flight_id', e.target.value)}
                    >
                        <option value="">None (Standby)</option>
                        {(flights || []).map(f => (
                            <option key={f.id} value={f.id}>{f.flight_no} - {f.route}</option>
                        ))}
                    </select>
                </div>
            </div>
        </form>
    );
};

const PilotsPage = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Pilots', 'create');
    const canUpdate = hasPermission(user, 'Pilots', 'edit');
    const canDelete = hasPermission(user, 'Pilots', 'delete');
    const { subscribe } = useSocket();

    const [stats, setStats] = useState({ total: 0, onDuty: 0, offDuty: 0, inTraining: 0 });
    const [list, setList] = useState([]);
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ type: null, data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchData();
        fetchStats();
        fetchFlights();
    }, []);

    const fetchFlights = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/flights');
            setFlights(res.data);
        } catch (e) {
            console.error('Failed to fetch flights:', e);
        }
    };

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/pilots');
            setList(res.data);
            setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/pilots/summary');
            setStats(res.data);
        } catch (e) { console.error(e); }
    };

    // WebSocket Listeners
    useEffect(() => {
        if (!!modal.type) return;

        const cleanup1 = subscribe('resource_created_pilots', () => { fetchData(); fetchStats(); });
        const cleanup2 = subscribe('resource_updated_pilots', () => { fetchData(); fetchStats(); });
        const cleanup3 = subscribe('resource_deleted_pilots', () => { fetchData(); fetchStats(); });
        const cleanup4 = subscribe('summary_updated', (data) => {
            if (data.resource === 'pilots') fetchStats();
        });

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [subscribe, modal.type]);

    const handleSave = async (finalData) => {
        try {
            if (modal.type === 'ADD') await axios.post('http://localhost:5000/api/pilots', finalData);
            else await axios.put(`http://localhost:5000/api/pilots/${modal.data.id}`, finalData);
            fetchData(); fetchStats(); setModal({ type: null });
        } catch (e) {
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Data Synchronization Error',
                message: e.response?.data?.message || 'The system was unable to save the pilot records. Please check the network connectivity.'
            });
        }
    };

    const handleDelete = async (id) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Confirm Deletion',
            message: 'Are you sure you want to remove this pilot from the fleet records? This action is permanent.',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/pilots/${id}`);
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                    fetchData(); fetchStats();
                } catch (e) {
                    setConfirmModal({
                        isOpen: true,
                        type: 'danger',
                        title: 'Selection Error',
                        message: 'This record cannot be deleted as it may be linked to active flight missions.'
                    });
                }
            }
        });
    };

    const getStatusBadge = (status) => {
        const map = {
            'On Duty': 'badge-on-duty',
            'Off Duty': 'badge-off-duty',
            'In Training': 'badge-training',
            'Standby': 'badge-standby'
        };
        const className = map[status] || 'badge-off-duty';
        return <span className={`badge-pilot ${className}`}>{status}</span>;
    };

    const renderDetail = () => (
        <div className="detail-view">
            <div className="detail-header">
                <div className="detail-avatar">{modal.data.name.charAt(0)}</div>
                <div className="detail-info">
                    <h2>{modal.data.name}</h2>
                    <p>{modal.data.license_no} • {modal.data.status}</p>
                </div>
            </div>
            <div className="detail-grid">
                <div className="detail-card">
                    <h4 style={{ marginTop: 0 }}>Pilot Qualifications</h4>
                    <div className="detail-row"><span className="detail-label">Age</span><span>{modal.data.age}</span></div>
                    <div className="detail-row"><span className="detail-label">Experience</span><span>{modal.data.experience_years} Years</span></div>
                    <div className="detail-row"><span className="detail-label">Ratings</span><span style={{ color: '#2563eb', fontWeight: 700 }}>{modal.data.qualification}</span></div>
                </div>
                <div className="detail-card">
                    <h4 style={{ marginTop: 0 }}>Operational Status</h4>
                    <div className="detail-row"><span className="detail-label">Current Duty</span>{getStatusBadge(modal.data.status)}</div>
                    <div className="detail-row"><span className="detail-label">Assigned Flight</span><span>{modal.data.assigned_flight_no || 'None'}</span></div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="premium-pilots-page">
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>Flight Deck Command</h1>
                    <p>Managing Pilot certifications, duty rosters, and qualifications</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium" style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #eef2f6' }}>
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#64748b' }}>LIVE PILOT TELEMETRY</span>
                    </div>
                    {canCreate && (
                        <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }} onClick={() => { setModal({ type: 'ADD', data: {} }); }}>
                            <Plus size={18} /> Add New Pilot
                        </button>
                    )}
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Users size={24} /></div>
                    <div className="kpi-data">
                        <h3>Total Command</h3>
                        <p className="val">{stats.total}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><UserCheck size={24} /></div>
                    <div className="kpi-data">
                        <h3>Active Duty</h3>
                        <p className="val">{stats.onDuty}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#64748b' }}><UserMinus size={24} /></div>
                    <div className="kpi-data">
                        <h3>Rest Period</h3>
                        <p className="val">{stats.offDuty}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><GraduationCap size={24} /></div>
                    <div className="kpi-data">
                        <h3>Training</h3>
                        <p className="val">{stats.inTraining}</p>
                    </div>
                </div>
            </div>

            <div className="premium-table-wrap">
                <div className="premium-table-controls">
                    <div className="premium-search-box">
                        <Search className="search-ico" size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input placeholder="Search callsigns or names..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <div className="table-actions">
                        <Award size={20} color="#94a3b8" />
                    </div>
                </div>
                <table className="pilot-premium-table">
                    <thead>
                        <tr>
                            <th>Pilot / Captain</th>
                            <th>Quals</th>
                            <th>Experience</th>
                            <th>Assigned Flight</th>
                            <th>Route</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Management</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {(() => {
                                const filteredList = list.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
                                return filteredList.length > 0 ? (
                                    filteredList.map(p => (
                                        <motion.tr
                                            key={p.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            layout
                                        >
                                            <td>
                                                <div className="pilot-info-cell">
                                                    <span className="name">{p.name}</span>
                                                    <span className="license">{p.license_no} Command</span>
                                                </div>
                                            </td>
                                            <td><span style={{ fontWeight: 600, color: '#334155' }}>{p.qualification}</span></td>
                                            <td style={{ fontWeight: 700 }}>{p.experience_years} Yrs</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span className="flight-pill">{p.assigned_flight_no || 'STANDBY'}</span>
                                                </div>
                                            </td>
                                            <td className="route-cell">{p.assigned_flight_route || '--'}</td>
                                            <td>{getStatusBadge(p.status)}</td>
                                            <td>
                                                <div className="pilot-actions">
                                                    <button className="btn-pilot-action" onClick={() => setModal({ type: 'VIEW', data: p })}><Info size={16} /></button>
                                                    {canUpdate && <button className="btn-pilot-action" onClick={() => { setModal({ type: 'EDIT', data: p }); }}><Edit2 size={16} /></button>}
                                                    {canDelete && <button className="btn-pilot-action delete" onClick={() => handleDelete(p.id)}><Trash2 size={16} /></button>}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" style={{ textAlign: 'center', padding: '4rem' }}>
                                            <div style={{ color: '#94a3b8' }}>
                                                <Users size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                                                <p>No pilots found matching your criteria</p>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })()}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={!!modal.type}
                onClose={() => setModal({ type: null })}
                title={modal.type === 'VIEW' ? 'Pilot Profile' : (modal.type === 'ADD' ? 'Add New Pilot' : 'Edit Pilot Records')}
                wide={modal.type === 'VIEW'}
                footer={modal.type !== 'VIEW' && (
                    <>
                        <button className="btn btn-outline" onClick={() => setModal({ type: null })}>Cancel</button>
                        <button type="submit" form="pilotForm" className="btn btn-primary">Synchronize Records</button>
                    </>
                )}
            >
                {modal.type === 'VIEW' ? renderDetail() : (
                    modal.type && <PilotEditForm
                        modalType={modal.type}
                        initialData={modal.data}
                        flights={flights}
                        onSave={handleSave}
                        onCancel={() => setModal({ type: null })}
                    />
                )}
            </Modal>

            <ConfirmationModal
                {...confirmModal}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};

export default PilotsPage;
