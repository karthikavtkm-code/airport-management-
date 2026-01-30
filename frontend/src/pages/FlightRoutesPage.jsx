import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Map, MapPin, Plus, Search, Edit2, Trash2, Info, ArrowRight, LayoutList, AlertTriangle, Navigation, Globe } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';
import { motion, AnimatePresence } from 'framer-motion';
import './FlightRoutesPage.css';

const RouteEditForm = ({ modalType, initialData, locations, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        route_name: '',
        status: 'Active',
        origin_id: '',
        destination_id: '',
        distance: '',
        duration: '',
        ...initialData
    });
    const [validationError, setValidationError] = React.useState('');
    const [touchedFields, setTouchedFields] = React.useState({ origin: false, destination: false });

    React.useEffect(() => {
        if (localData.origin_id && localData.destination_id && localData.origin_id === localData.destination_id) {
            setValidationError('Origin and Destination cannot be the same. Please select a different destination.');
        } else {
            setValidationError('');
        }
    }, [localData.origin_id, localData.destination_id]);

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
        if (field === 'origin_id') setTouchedFields(prev => ({ ...prev, origin: true }));
        if (field === 'destination_id') setTouchedFields(prev => ({ ...prev, destination: true }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validationError) return;
        onSave(localData);
    };

    const showOriginError = validationError && touchedFields.origin;
    const showDestinationError = validationError && touchedFields.destination;

    return (
        <form id="routeForm" onSubmit={handleSubmit}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Route Name</label>
                    <input
                        required
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        placeholder="e.g. LHR-JFK"
                        value={localData.route_name || ''}
                        onChange={e => handleChange('route_name', e.target.value)}
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Status</label>
                    <select
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        value={localData.status || 'Active'}
                        onChange={e => handleChange('status', e.target.value)}
                    >
                        <option value="Active">Operational (Active)</option>
                        <option value="Inactive">Suspended (Inactive)</option>
                    </select>
                </div>
                <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>
                        Origin Node {showOriginError && <AlertTriangle size={16} color="#ef4444" />}
                    </label>
                    <select
                        required
                        className="form-input"
                        style={{
                            width: '100%', padding: '0.75rem', borderRadius: '0.75rem',
                            border: showOriginError ? '2px solid #ef4444' : '1px solid #e2e8f0',
                            backgroundColor: showOriginError ? '#fef2f2' : ''
                        }}
                        value={localData.origin_id || ''}
                        onChange={e => handleChange('origin_id', e.target.value)}
                    >
                        <option value="">Select Origin</option>
                        {locations.map(l => (
                            <option key={l.id} value={l.id} disabled={localData.destination_id && String(l.id) === String(localData.destination_id)}>{l.city} ({l.airport_code})</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>
                        Destination Node {showDestinationError && <AlertTriangle size={16} color="#ef4444" />}
                    </label>
                    <select
                        required
                        className="form-input"
                        style={{
                            width: '100%', padding: '0.75rem', borderRadius: '0.75rem',
                            border: showDestinationError ? '2px solid #ef4444' : '1px solid #e2e8f0',
                            backgroundColor: showDestinationError ? '#fef2f2' : ''
                        }}
                        value={localData.destination_id || ''}
                        onChange={e => handleChange('destination_id', e.target.value)}
                    >
                        <option value="">Select Destination</option>
                        {locations.map(l => (
                            <option key={l.id} value={l.id} disabled={localData.origin_id && String(l.id) === String(localData.origin_id)}>{l.city} ({l.airport_code})</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Vector Distance</label>
                    <input
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        placeholder="e.g. 5500 km"
                        value={localData.distance || ''}
                        onChange={e => handleChange('distance', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>Mission Duration</label>
                    <input
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        placeholder="e.g. 7h 30m"
                        value={localData.duration || ''}
                        onChange={e => handleChange('duration', e.target.value)}
                    />
                </div>
            </div>
            {validationError && (
                <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '8px', fontSize: '0.875rem', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={16} /> {validationError}
                </div>
            )}
        </form>
    );
};

const FlightRoutesPage = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Flight Routes', 'create');
    const canUpdate = hasPermission(user, 'Flight Routes', 'edit');
    const canDelete = hasPermission(user, 'Flight Routes', 'delete');
    const { subscribe } = useSocket();

    const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
    const [list, setList] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ type: null, data: null, dataDetailed: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    useEffect(() => {
        fetchData();
        fetchStats();
        fetchLocations();
    }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes');
            setList(res.data);
            setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes/summary');
            setStats(res.data);
        } catch (e) { console.error(e); }
    };

    const fetchLocations = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes/locations');
            setLocations(res.data);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (!!modal.type) return;
        const cleanup1 = subscribe('resource_created_routes', () => { fetchData(); fetchStats(); });
        const cleanup2 = subscribe('resource_updated_routes', () => { fetchData(); fetchStats(); });
        const cleanup3 = subscribe('resource_deleted_routes', () => { fetchData(); fetchStats(); });
        return () => { [cleanup1, cleanup2, cleanup3].forEach(c => c && c()); };
    }, [subscribe, modal.type]);

    const handleSave = async (finalData) => {
        try {
            if (modal.type === 'ADD') await axios.post('http://localhost:5000/api/routes', finalData);
            else await axios.put(`http://localhost:5000/api/routes/${modal.data.id}`, finalData);
            fetchData(); fetchStats(); setModal({ type: null });
        } catch (e) {
            alert(e.response?.data?.error || 'Synchronization Error');
        }
    };

    const handleDelete = async (id) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete Mission Path',
            message: 'Are you sure you want to remove this flight route? This action cannot be reversed.',
            onConfirm: async () => {
                try {
                    await axios.delete(`http://localhost:5000/api/routes/${id}`);
                    fetchData(); fetchStats(); setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (e) { console.error(e); }
            }
        });
    };

    const getStatusBadge = (status) => {
        const className = status === 'Active' ? 'badge-active' : 'badge-inactive';
        return <span className={`badge-route ${className}`}>{status}</span>;
    };

    const openDetail = async (row) => {
        setModal({ type: 'VIEW', data: row });
        try {
            const res = await axios.get(`http://localhost:5000/api/routes/${row.id}`);
            setModal({ type: 'VIEW', data: row, dataDetailed: res.data });
        } catch (e) { alert('Failed to load mission intelligence'); }
    };

    const renderDetail = () => {
        if (!modal.dataDetailed) return <div style={{ padding: '2rem', textAlign: 'center' }}><Navigation className="spin" /> Syncing Intelligence...</div>;
        const d = modal.dataDetailed;
        return (
            <div className="detail-view">
                <div className="detail-header" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '2.5rem 2rem', color: 'white', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="detail-avatar" style={{ width: '4rem', height: '4rem', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Globe size={32} />
                    </div>
                    <div className="detail-info">
                        <h2 style={{ margin: 0, fontSize: '1.75rem' }}>{d.route_name}</h2>
                        <p style={{ margin: '0.25rem 0 0', opacity: 0.7 }}>{d.distance} • {d.duration} Flight Path</p>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                        {getStatusBadge(d.status)}
                    </div>
                </div>

                <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="detail-card" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #eef2f6' }}>
                        <h4 style={{ marginTop: 0, color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Departure Node</h4>
                        <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>City</span><span style={{ fontWeight: 700 }}>{d.origin_city}</span></div>
                        <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Terminal</span><span style={{ fontWeight: 700 }}>{d.origin_name} ({d.origin_code})</span></div>
                    </div>
                    <div className="detail-card" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #eef2f6' }}>
                        <h4 style={{ marginTop: 0, color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Arrival Node</h4>
                        <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>City</span><span style={{ fontWeight: 700 }}>{d.dest_city}</span></div>
                        <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}><span style={{ color: '#64748b' }}>Terminal</span><span style={{ fontWeight: 700 }}>{d.dest_name} ({d.dest_code})</span></div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <h4 style={{ color: '#64748b', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em', marginBottom: '1rem' }}>Vector Waypoints ({d.stops ? d.stops.length : 0})</h4>
                    <div className="premium-table-wrap" style={{ borderRadius: '1rem' }}>
                        <table className="route-premium-table">
                            <thead><tr><th>Seq</th><th>Waypoint</th><th>Arr</th><th>Dep</th><th>Duration</th></tr></thead>
                            <tbody>
                                {d.stops && d.stops.map(s => (
                                    <tr key={s.id}>
                                        <td style={{ fontWeight: 800 }}>{s.ordering}</td>
                                        <td>{s.city} ({s.airport_code})</td>
                                        <td>{s.arrival_time}</td>
                                        <td>{s.departure_time}</td>
                                        <td>{s.duration}</td>
                                    </tr>
                                ))}
                                {(!d.stops || d.stops.length === 0) && <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Direct Mission Path (Non-stop)</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="premium-routes-page">
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>Global Network Vectors</h1>
                    <p>Managing structural flight paths and node intelligence</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium" style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #eef2f6' }}>
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#64748b' }}>MAP VECTOR SYNC</span>
                    </div>
                    {canCreate && (
                        <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }} onClick={() => setModal({ type: 'ADD', data: {} })}>
                            <Plus size={18} /> Define New Vector
                        </button>
                    )}
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Map size={24} /></div>
                    <div className="kpi-data"><h3>Total Vectors</h3><p className="val">{stats.total}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><ArrowRight size={24} /></div>
                    <div className="kpi-data"><h3>Active Paths</h3><p className="val">{stats.active}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#64748b' }}><LayoutList size={24} /></div>
                    <div className="kpi-data"><h3>Suspended</h3><p className="val">{stats.inactive}</p></div>
                </div>
            </div>

            <div className="premium-table-wrap">
                <div className="premium-table-controls">
                    <div className="premium-search-box">
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                        <input placeholder="Search mission IDs or city names..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>
                <table className="route-premium-table">
                    <thead>
                        <tr>
                            <th>Mission ID</th>
                            <th>Origin Node</th>
                            <th>Destination Node</th>
                            <th>Waypoints</th>
                            <th>Vector Metrics</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Management</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {(() => {
                                const filtered = list.filter(r =>
                                    r.route_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    r.origin_city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    r.dest_city.toLowerCase().includes(searchTerm.toLowerCase())
                                );
                                return filtered.map(r => (
                                    <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} layout>
                                        <td><span className="route-name-pill">{r.route_name}</span></td>
                                        <td>
                                            <div className="location-info-cell">
                                                <span className="city-text">{r.origin_city}</span>
                                                <span className="code-text">{r.origin_code} Node</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="location-info-cell">
                                                <span className="city-text">{r.dest_city}</span>
                                                <span className="code-text">{r.dest_code} Node</span>
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 700 }}>{r.stops_count}</td>
                                        <td style={{ fontSize: '0.8125rem', color: '#64748b', fontWeight: 600 }}>{r.distance} • {r.duration}</td>
                                        <td>{getStatusBadge(r.status)}</td>
                                        <td>
                                            <div className="route-actions">
                                                <button className="btn-route-action" onClick={() => openDetail(r)}><Info size={16} /></button>
                                                {canUpdate && <button className="btn-route-action" onClick={() => setModal({ type: 'EDIT', data: r })}><Edit2 size={16} /></button>}
                                                {canDelete && <button className="btn-route-action delete" onClick={() => handleDelete(r.id)}><Trash2 size={16} /></button>}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ));
                            })()}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={!!modal.type}
                onClose={() => setModal({ type: null })}
                title={modal.type === 'VIEW' ? 'Mission Path Intelligence' : (modal.type === 'ADD' ? 'Define New Path' : 'Update Vector Constraints')}
                wide={modal.type === 'VIEW'}
                footer={modal.type !== 'VIEW' && (
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem' }}>
                        <button className="btn btn-outline" onClick={() => setModal({ type: null })}>Discard</button>
                        <button type="submit" form="routeForm" className="btn btn-primary">Synchronize Vector</button>
                    </div>
                )}
            >
                {modal.type === 'VIEW' ? renderDetail() : (
                    modal.type && <RouteEditForm
                        modalType={modal.type}
                        initialData={modal.data}
                        locations={locations}
                        onSave={handleSave}
                        onCancel={() => setModal({ type: null })}
                    />
                )}
            </Modal>

            <ConfirmationModal {...confirmModal} onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} />
        </div>
    );
};

export default FlightRoutesPage;
