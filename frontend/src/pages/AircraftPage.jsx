import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Plane, Wrench, AlertCircle, BarChart3, Plus, Search,
    Filter, MoreHorizontal, Edit2, Trash2, CheckCircle,
    Calendar, Users, Info, X, Clock, Award
} from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import { hasPermission } from '../utils/rbac';
import { motion, AnimatePresence } from 'framer-motion';
import './AircraftPage.css';

const AircraftEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        registration_number: '',
        model: '',
        brand: '',
        capacity: 0,
        type: 'Passenger',
        manufacture_year: new Date().getFullYear(),
        status: 'Active',
        issues: '',
        last_service_date: '',
        next_service_due: '',
        ...initialData
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setLocalData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(localData);
    };

    return (
        <form id="aircraft-form" onSubmit={handleSubmit}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Registration Number</label>
                    <input name="registration_number" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.registration_number || ''} onChange={handleChange} required autoFocus />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Brand</label>
                    <input name="brand" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.brand || ''} onChange={handleChange} required placeholder="e.g. Boeing" />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Model</label>
                    <input name="model" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.model || ''} onChange={handleChange} required placeholder="e.g. 737 MAX" />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Type</label>
                    <select name="type" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.type || 'Passenger'} onChange={handleChange}>
                        <option value="Passenger">Passenger</option>
                        <option value="Cargo">Cargo</option>
                        <option value="Private">Private</option>
                        <option value="Military">Military</option>
                    </select>
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Capacity</label>
                    <input type="number" name="capacity" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.capacity || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Manufacture Year</label>
                    <input type="number" name="manufacture_year" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.manufacture_year || ''} onChange={handleChange} required />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Status</label>
                    <select name="status" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.status || 'Active'} onChange={handleChange}>
                        <option value="Active">Operational (Active)</option>
                        <option value="Maintenance">Maintenance Required</option>
                        <option value="Retired">Decommissioned (Retired)</option>
                    </select>
                </div>
                {modalType === 'EDIT' && (
                    <>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Last Service</label>
                            <input type="date" name="last_service_date" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.last_service_date ? localData.last_service_date.split('T')[0] : ''} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Next Due</label>
                            <input type="date" name="next_service_due" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.next_service_due ? localData.next_service_due.split('T')[0] : ''} onChange={handleChange} />
                        </div>
                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Operational Issues / Maintenance Notes</label>
                            <textarea name="issues" rows="3" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={localData.issues || ''} onChange={handleChange}></textarea>
                        </div>
                    </>
                )}
            </div>
        </form>
    );
};

const AircraftPage = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Aircraft', 'create');
    const canUpdate = hasPermission(user, 'Aircraft', 'edit');
    const canDelete = hasPermission(user, 'Aircraft', 'delete');
    const { subscribe, emit, connected } = useSocket();
    const { info, error: notifyError } = useNotification();

    const [stats, setStats] = useState({ total: 0, active: 0, maintenance: 0, retired: 0 });
    const [aircraftList, setAircraftList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalState, setModalState] = useState({ type: null, data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_resources', { resourceType: 'aircraft' });
    }, [emit, connected]);

    const fetchStats = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_aircraft_stats');
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchData();
            fetchStats();
        }
    }, [connected, fetchData, fetchStats]);

    useEffect(() => {
        if (!!modalState.type) return;

        const cleanup_data = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === 'aircraft') {
                setAircraftList(data || []);
                setLoading(false);
            }
        });

        const cleanup_stats = subscribe('aircraft_stats_data', (data) => {
            setStats(data);
        });

        const cleanup1 = subscribe('resource_created_aircraft', () => { fetchData(); fetchStats(); });
        const cleanup2 = subscribe('resource_updated_aircraft', () => { fetchData(); fetchStats(); });
        const cleanup3 = subscribe('resource_deleted_aircraft', () => { fetchData(); fetchStats(); });

        return () => {
            [cleanup_data, cleanup_stats, cleanup1, cleanup2, cleanup3].forEach(c => c && c());
        };
    }, [subscribe, modalState.type, fetchData, fetchStats]);

    const handleSave = async (finalData) => {
        try {
            if (modalState.type === 'ADD') await axios.post('http://localhost:5000/api/aircraft', finalData);
            else await axios.put(`http://localhost:5000/api/aircraft/${modalState.data.id}`, finalData);
            fetchData(); fetchStats(); setModalState({ type: null });
        } catch (error) {
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Inventory Sync Error',
                message: error.response?.data?.message || 'Critical failure: Could not update the aircraft inventory record.'
            });
        }
    };

    const handleDelete = async (id) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete Aircraft',
            message: 'Are you sure you want to remove this aircraft from the fleet? This action is permanent.',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/aircraft/${id}`);
                    fetchData(); fetchStats(); setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    setConfirmModal({
                        isOpen: true,
                        type: 'danger',
                        title: 'Fleet Retention Alert',
                        message: 'Selection Error: This aircraft has active duty assignments and cannot be removed.'
                    });
                }
            }
        });
    };

    const getStatusBadge = (status) => {
        const map = { 'Active': 'badge-active', 'Maintenance': 'badge-maintenance', 'Retired': 'badge-retired' };
        const className = map[status] || 'badge-retired';
        return <span className={`badge-aircraft ${className}`}>{status}</span>;
    };

    const renderDetails = () => (
        <div className="detail-view">
            <div className="detail-header" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '2.5rem 2rem', color: 'white', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div className="detail-avatar" style={{ width: '4rem', height: '4rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 800 }}>
                    <Plane size={32} />
                </div>
                <div className="detail-info">
                    <h2 style={{ margin: 0, fontSize: '1.75rem' }}>{modalState.data.registration_number}</h2>
                    <p style={{ margin: '0.25rem 0 0', opacity: 0.7 }}>{modalState.data.brand} {modalState.data.model} Command Asset</p>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                    {getStatusBadge(modalState.data.status)}
                </div>
            </div>

            <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="detail-card" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #eef2f6' }}>
                    <h4 style={{ marginTop: 0, color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Fleet Specification</h4>
                    <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Mission Type</span><span style={{ fontWeight: 700 }}>{modalState.data.type}</span></div>
                    <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Max Capacity</span><span style={{ fontWeight: 700 }}>{modalState.data.capacity} Pax</span></div>
                    <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Mfg Year</span><span style={{ fontWeight: 700 }}>{modalState.data.manufacture_year}</span></div>
                </div>

                <div className="detail-card" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #eef2f6' }}>
                    <h4 style={{ marginTop: 0, color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Health Monitoring</h4>
                    <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Last Inspection</span><span style={{ fontWeight: 700 }}>{modalState.data.last_service_date ? new Date(modalState.data.last_service_date).toLocaleDateString() : 'N/A'}</span></div>
                    <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Next Recertification</span><span style={{ fontWeight: 700, color: '#e11d48' }}>{modalState.data.next_service_due ? new Date(modalState.data.next_service_due).toLocaleDateString() : 'N/A'}</span></div>
                    <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '0.5rem', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                        <span style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 800, textTransform: 'uppercase' }}>Active Telemetry: </span>
                        <span style={{ fontSize: '0.85rem', color: '#1e293b' }}>{modalState.data.issues || 'Nominal - All systems green'}</span>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="premium-aircraft-page">
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>Fleet Command & Inventory</h1>
                    <p>Managing global asset readiness and maintenance protocols</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium" style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #eef2f6' }}>
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#64748b' }}>GLOBAL ASSET SYNC</span>
                    </div>
                    {canCreate && (
                        <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }} onClick={() => setModalState({ type: 'ADD', data: {} })}>
                            <Plus size={18} /> Commission Asset
                        </button>
                    )}
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Plane size={24} /></div>
                    <div className="kpi-data"><h3>Total Fleet</h3><p className="val">{stats.total}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><CheckCircle size={24} /></div>
                    <div className="kpi-data"><h3>Operational</h3><p className="val">{stats.active}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Wrench size={24} /></div>
                    <div className="kpi-data"><h3>Maintenance</h3><p className="val">{stats.maintenance}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#64748b' }}><AlertCircle size={24} /></div>
                    <div className="kpi-data"><h3>Retired</h3><p className="val">{stats.retired}</p></div>
                </div>
            </div>

            <div className="premium-table-wrap">
                <div className="premium-table-controls">
                    <div className="premium-search-box">
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                        <input placeholder="Filter by registration or model..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                    <button className="btn-aircraft-action" title="Telemetry History"><BarChart3 size={18} /></button>
                </div>
                <table className="aircraft-premium-table">
                    <thead>
                        <tr>
                            <th>Registrar</th>
                            <th>Model / Brand</th>
                            <th>Mission Config</th>
                            <th>Pax Cap</th>
                            <th>Status</th>
                            <th>Service Lock</th>
                            <th style={{ textAlign: 'right' }}>Management</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {aircraftList.length > 0 ? aircraftList.filter(item =>
                                item.registration_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                item.model.toLowerCase().includes(searchTerm.toLowerCase())
                            ).map(item => (
                                <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} layout>
                                    <td><span className="reg-no-pill">{item.registration_number}</span></td>
                                    <td>
                                        <div className="model-info-cell">
                                            <span className="model-text">{item.model}</span>
                                            <span className="brand-text">{item.brand} Fleet</span>
                                        </div>
                                    </td>
                                    <td><span style={{ fontWeight: 600, color: '#475569' }}>{item.type}</span></td>
                                    <td style={{ fontWeight: 700 }}>{item.capacity}</td>
                                    <td>{getStatusBadge(item.status)}</td>
                                    <td style={{ fontSize: '0.85rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b' }}><Clock size={12} /> {item.next_service_due ? new Date(item.next_service_due).toLocaleDateString() : 'N/A'}</div>
                                    </td>
                                    <td>
                                        <div className="aircraft-actions">
                                            <button className="btn-aircraft-action" onClick={() => setModalState({ type: 'VIEW', data: item })}><Info size={16} /></button>
                                            {canUpdate && <button className="btn-aircraft-action" onClick={() => setModalState({ type: 'EDIT', data: item })}><Edit2 size={16} /></button>}
                                            {canDelete && <button className="btn-aircraft-action delete" onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>}
                                        </div>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>No fleet assets match current search vector.</td></tr>
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={!!modalState.type}
                onClose={() => setModalState({ type: null })}
                title={modalState.type === 'VIEW' ? 'Fleet Asset Profile' : (modalState.type === 'ADD' ? 'Commission New Asset' : 'Modify Asset Profile')}
                wide={modalState.type === 'VIEW'}
                footer={modalState.type !== 'VIEW' && (
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem' }}>
                        <button className="btn btn-outline" onClick={() => setModalState({ type: null })}>Cancel</button>
                        <button type="submit" form="aircraft-form" className="btn btn-primary">Synchronize Asset</button>
                    </div>
                )}
            >
                {modalState.type === 'VIEW' ? renderDetails() : (
                    modalState.type && <AircraftEditForm modalType={modalState.type} initialData={modalState.data} onSave={handleSave} onCancel={() => setModalState({ type: null })} />
                )}
            </Modal>

            <ConfirmationModal {...confirmModal} onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} />
        </div>
    );
};

export default AircraftPage;
