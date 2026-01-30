import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserCheck, Coffee, Briefcase, Plus, Search, Edit2, Trash2, Info } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';
import { motion, AnimatePresence } from 'framer-motion';
import './CabinCrewPage.css';

const CrewEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        name: '',
        role: 'Attendant',
        experience_years: '',
        status: 'Off Duty',
        assigned_flight_id: '',
        ...initialData
    });

    const [flights, setFlights] = React.useState([]);

    React.useEffect(() => {
        const fetchFlights = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/flights');
                setFlights(res.data);
            } catch (e) {
                console.error('Error fetching flights:', e);
            }
        };
        fetchFlights();
    }, []);

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(localData);
    };

    return (
        <form id="crewForm" onSubmit={handleSubmit}>
            <div className="form-grid">
                <div className="form-group">
                    <label>Full Name</label>
                    <input
                        required
                        value={localData.name || ''}
                        onChange={e => handleChange('name', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label>Role</label>
                    <select
                        value={localData.role || 'Attendant'}
                        onChange={e => handleChange('role', e.target.value)}
                    >
                        <option value="Senior">Senior</option>
                        <option value="Junior">Junior</option>
                        <option value="Attendant">Attendant</option>
                    </select>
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
                    <label>Status</label>
                    <select
                        value={localData.status || 'Off Duty'}
                        onChange={e => handleChange('status', e.target.value)}
                    >
                        <option value="On Duty">On Duty</option>
                        <option value="Off Duty">Off Duty</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Standby">Standby</option>
                    </select>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Assigned Flight</label>
                    <select
                        value={localData.assigned_flight_id || ''}
                        onChange={e => handleChange('assigned_flight_id', e.target.value)}
                    >
                        <option value="">No Flight Assigned (Standby)</option>
                        {flights.map(f => (
                            <option key={f.id} value={f.id}>
                                {f.flight_no} - {f.route} ({f.airline})
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </form>
    );
};

const CabinCrewPage = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Cabin Crew', 'create');
    const canUpdate = hasPermission(user, 'Cabin Crew', 'edit');
    const canDelete = hasPermission(user, 'Cabin Crew', 'delete');
    const { subscribe } = useSocket();

    const [stats, setStats] = useState({ total: 0, onDuty: 0, offDuty: 0, onLeave: 0 });
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ type: null, data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchData();
        fetchStats();
    }, []);

    // WebSocket Listeners
    useEffect(() => {
        if (!!modal.type) return; // PAUSE WHILE MODAL IS OPEN

        const cleanup1 = subscribe('resource_created_cabin_crew', () => { fetchData(); fetchStats(); });
        const cleanup2 = subscribe('resource_updated_cabin_crew', () => { fetchData(); fetchStats(); });
        const cleanup3 = subscribe('resource_deleted_cabin_crew', () => { fetchData(); fetchStats(); });
        const cleanup4 = subscribe('summary_updated', (data) => {
            if (data.resource === 'cabin_crew') fetchStats();
        });

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [subscribe, modal.type]);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/cabin-crew');
            setList(res.data);
            setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/cabin-crew/summary');
            setStats(res.data);
        } catch (e) { console.error(e); }
    };

    const handleSave = async (finalData) => {
        try {
            if (modal.type === 'ADD') await axios.post('http://localhost:5000/api/cabin-crew', finalData);
            else await axios.put(`http://localhost:5000/api/cabin-crew/${modal.data.id}`, finalData);
            fetchData(); fetchStats(); setModal({ type: null });
        } catch (e) {
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Roster Synchronization Failed',
                message: e.response?.data?.message || 'Internal system error: Unable to update crew assignment logs.'
            });
        }
    };

    const handleDelete = async (id) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete Crew Member',
            message: 'Are you sure you want to remove this crew member from the roster? This action cannot be undone.',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/cabin-crew/${id}`);
                    fetchData();
                    fetchStats();
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (e) {
                    console.error(e);
                    setConfirmModal({
                        isOpen: true,
                        type: 'danger',
                        title: 'Logistics Conflict',
                        message: 'The system prevented the removal of this crew member. Active deployment or safety logs may be linked.'
                    });
                }
            }
        });
    };

    const getRoleBadge = (role) => {
        const roles = {
            'Senior': { bg: '#e0e7ff', col: '#3730a3', label: 'SR' },
            'Junior': { bg: '#ecfeff', col: '#0e7490', label: 'JR' },
            'Attendant': { bg: '#f1f5f9', col: '#475569', label: 'AT' }
        };
        const config = roles[role] || roles['Attendant'];
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="role-tag" style={{ background: config.bg, color: config.col }}>{config.label}</span>
                <span style={{ fontWeight: 600, color: '#475569' }}>{role}</span>
            </div>
        );
    };

    const renderDetail = () => (
        <div className="detail-view">
            <div className="detail-header">
                <div className="detail-avatar">{modal.data.name.charAt(0)}</div>
                <div className="detail-info">
                    <h2>{modal.data.name}</h2>
                    <p>{modal.data.role} • {modal.data.status}</p>
                </div>
            </div>
            <div className="detail-grid">
                <div className="detail-card">
                    <h4 style={{ marginTop: 0 }}>Profile</h4>
                    <div className="detail-row"><span className="detail-label">Role</span><span>{modal.data.role}</span></div>
                    <div className="detail-row"><span className="detail-label">Experience</span><span>{modal.data.experience_years} Years</span></div>
                </div>
                <div className="detail-card">
                    <h4 style={{ marginTop: 0 }}>Assignment</h4>
                    <div className="detail-row"><span className="detail-label">Status</span><span className={`status-badge ${modal.data.status.replace(' ', '-').toLowerCase()}`}>{modal.data.status}</span></div>
                    <div className="detail-row"><span className="detail-label">Current Flight</span><span>{modal.data.assigned_flight_no || 'None'}</span></div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="premium-fleet-page">
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>Cabin Crew Roster</h1>
                    <p>Strategic deployment and mission readiness control</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium">
                        <div className="status-dot-green"></div>
                        <span>SYNCING ROSTER</span>
                    </div>
                    {canCreate && (
                        <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }} onClick={() => { setModal({ type: 'ADD', data: {} }); }}>
                            <Plus size={18} /> Add Crew
                        </button>
                    )}
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Users size={24} /></div>
                    <div className="kpi-data">
                        <h3>Total Crew</h3>
                        <p className="val">{stats.total}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><UserCheck size={24} /></div>
                    <div className="kpi-data">
                        <h3>On Duty</h3>
                        <p className="val">{stats.onDuty}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#64748b' }}><Briefcase size={24} /></div>
                    <div className="kpi-data">
                        <h3>Off Duty</h3>
                        <p className="val">{stats.offDuty}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Coffee size={24} /></div>
                    <div className="kpi-data">
                        <h3>On Leave</h3>
                        <p className="val">{stats.onLeave}</p>
                    </div>
                </div>
            </div>

            {list.length > 0 && (
                <div className="premium-table-wrap">
                    <div className="premium-table-controls">
                        <div className="premium-search-box">
                            <Search className="search-ico" size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input placeholder="Filter roster callsigns..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                    </div>
                    <table className="fleet-premium-table">
                        <thead>
                            <tr>
                                <th>Crew Member</th>
                                <th>Role</th>
                                <th>Experience</th>
                                <th>Assigned Flight</th>
                                <th>Route</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Action Center</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const filteredList = list.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
                                return filteredList.length > 0 ? (
                                    filteredList.map(p => (
                                        <tr key={p.id}>
                                            <td>
                                                <div className="crew-name-cell">
                                                    <span className="name">{p.name}</span>
                                                    <span className="role">{p.role} Assignment</span>
                                                </div>
                                            </td>
                                            <td>{getRoleBadge(p.role)}</td>
                                            <td style={{ fontWeight: 600 }}>{p.experience_years} Yrs</td>
                                            <td><span className="flight-number-pill">{p.assigned_flight_no || 'STANDBY'}</span></td>
                                            <td>
                                                {p.assigned_flight_route ? (
                                                    <div className="route-info-cell">
                                                        <span className="route-text">{p.assigned_flight_route}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted" style={{ fontSize: '0.8rem' }}>Untracked</span>
                                                )}
                                            </td>
                                            <td><span className={`badge-premium badge-${p.status.replace(' ', '-').toLowerCase()}`}>{p.status}</span></td>
                                            <td>
                                                <div className="ops-action-center">
                                                    <button className="btn-ops-action" title="View Profile" onClick={() => setModal({ type: 'VIEW', data: p })}><Info size={16} /></button>
                                                    {canUpdate && <button className="btn-ops-action" title="Edit Assignment" onClick={() => { setModal({ type: 'EDIT', data: p }); }}><Edit2 size={16} /></button>}
                                                    {canDelete && <button className="btn-ops-action delete" title="Remove" onClick={() => handleDelete(p.id)}><Trash2 size={16} /></button>}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                                <Search size={40} style={{ opacity: 0.5 }} />
                                                <div>
                                                    <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-main)' }}>
                                                        {searchTerm ? 'No matches found' : 'No crew members found'}
                                                    </h4>
                                                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                                                        {searchTerm ? `No crew members match "${searchTerm}"` : 'Your crew roster is empty.'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })()}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                isOpen={!!modal.type}
                onClose={() => setModal({ type: null })}
                title={modal.type === 'VIEW' ? 'Crew Profile' : (modal.type === 'ADD' ? 'Add Crew Member' : 'Edit Crew Member')}
                wide={modal.type === 'VIEW'}
                footer={modal.type !== 'VIEW' && (
                    <>
                        <button className="btn btn-outline" onClick={() => setModal({ type: null })}>Cancel</button>
                        <button type="submit" form="crewForm" className="btn btn-primary">Save Changes</button>
                    </>
                )}
            >
                {modal.type === 'VIEW' ? renderDetail() : (
                    modal.type && <CrewEditForm
                        modalType={modal.type}
                        initialData={modal.data}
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

export default CabinCrewPage;
