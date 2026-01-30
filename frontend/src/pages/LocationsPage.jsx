import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { MapPin, Plus, Search, Edit2, Trash2, Globe, Navigation, PlaneLanding, PlaneTakeoff, Map, Activity, ShieldCheck } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useSocket } from '../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import './LocationsPage.css';

const LocationEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        city: '',
        country: '',
        airport_name: '',
        airport_code: '',
        status: 'Active',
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
        <form id="locForm" onSubmit={handleSubmit}>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Airport / Facility Name</label>
                    <input
                        required
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        value={localData.airport_name || ''}
                        onChange={e => handleChange('airport_name', e.target.value)}
                        placeholder="e.g. Heathrow International"
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>City</label>
                    <input
                        required
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        value={localData.city || ''}
                        onChange={e => handleChange('city', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Country</label>
                    <input
                        required
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        value={localData.country || ''}
                        onChange={e => handleChange('country', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>IATA/Node Code</label>
                    <input
                        required
                        className="form-input"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '0.75rem',
                            border: '1px solid #e2e8f0',
                            textTransform: 'uppercase'
                        }}
                        maxLength={3}
                        value={localData.airport_code || ''}
                        onChange={e => handleChange('airport_code', e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Operational Status</label>
                    <select
                        className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                        value={localData.status || 'Active'}
                        onChange={e => handleChange('status', e.target.value)}
                    >
                        <option value="Active">Operational (Active)</option>
                        <option value="Inactive">Closed (Inactive)</option>
                    </select>
                </div>
            </div>
        </form>
    );
};

const LocationsPage = ({ type = 'Location' }) => {
    const isOrigin = type === 'Origin';
    const themeClass = isOrigin ? 'theme-origin' : 'theme-destination';

    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ type: null, data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
    const { subscribe } = useSocket();

    const fetchData = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/routes/locations');
            setList(res.data);
            setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // WebSocket Listeners
    useEffect(() => {
        if (!!modal.type) return;

        const cleanup1 = subscribe('resource_created_locations', fetchData);
        const cleanup2 = subscribe('resource_updated_locations', fetchData);
        const cleanup3 = subscribe('resource_deleted_locations', fetchData);

        return () => {
            [cleanup1, cleanup2, cleanup3].forEach(c => c && c());
        };
    }, [subscribe, modal.type, fetchData]);

    const handleSave = async (finalData) => {
        try {
            if (modal.type === 'ADD') await axios.post('http://localhost:5000/api/routes/locations', finalData);
            else await axios.put(`http://localhost:5000/api/routes/locations/${modal.data.id}`, finalData);
            fetchData(); setModal({ type: null });
        } catch (e) { alert('Synchronization Error'); }
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            id,
            title: `Decommission ${type}?`,
            message: `Are you sure you want to remove this ${type.toLowerCase()}? This may impact active route definitions.`
        });
    };

    const handleConfirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/routes/locations/${confirmModal.id}`);
            fetchData();
            setConfirmModal({ isOpen: false, id: null });
        } catch (e) {
            setConfirmModal({ ...confirmModal, isOpen: false });
            alert('Integrity Alert: Resource is currently mapped to active flight routes.');
        }
    };

    const stats = {
        total: list.length,
        active: list.filter(l => l.status === 'Active').length,
        inactive: list.filter(l => l.status === 'Inactive').length,
    };

    return (
        <div className={`premium-locations-page ${themeClass}`}>
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>{type === 'Origin' ? 'Departure Hubs' : 'Arrival Hubs'}</h1>
                    <p>{isOrigin ? 'Managing mission starting points and ground readiness' : 'Managing mission destinations and global network nodes'}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="sync-pill-premium" style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #eef2f6', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: isOrigin ? '#3b82f6' : '#10b981', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#64748b' }}>NETWORK NODE SYNC</span>
                    </div>
                    <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem', background: isOrigin ? '#3b82f6' : '#10b981', borderColor: isOrigin ? '#3b82f6' : '#10b981' }} onClick={() => { setModal({ type: 'ADD', data: {} }); }}>
                        <Plus size={18} /> Define New Hub
                    </button>
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box">
                        <Map size={24} />
                    </div>
                    <div className="kpi-data">
                        <h3>Total {type}s</h3>
                        <p className="val">{stats.total}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box">
                        <Activity size={24} />
                    </div>
                    <div className="kpi-data">
                        <h3>Operational</h3>
                        <p className="val">{stats.active}</p>
                    </div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box">
                        <ShieldCheck size={24} />
                    </div>
                    <div className="kpi-data">
                        <h3>High Availability</h3>
                        <p className="val">100%</p>
                    </div>
                </div>
            </div>

            <div className="premium-table-wrap">
                <div className="premium-table-controls">
                    <div className="premium-search-box">
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                        <input
                            placeholder="Filter by city, code or airport name..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn-action" title="Reload Intelligence"><Activity size={18} /></button>
                </div>

                <table className="location-premium-table">
                    <thead>
                        <tr>
                            <th>Hub City</th>
                            <th>Node Code</th>
                            <th>Facility Identification</th>
                            <th>Country</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Management</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {(() => {
                                const filtered = list.filter(l =>
                                    l.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    l.airport_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    l.airport_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    l.country.toLowerCase().includes(searchTerm.toLowerCase())
                                );

                                if (filtered.length === 0) {
                                    return (
                                        <tr>
                                            <td colSpan="6" style={{ textAlign: 'center', padding: '5rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', color: '#94a3b8' }}>
                                                    <Globe size={48} style={{ opacity: 0.2 }} />
                                                    <div>
                                                        <h4 style={{ margin: 0, color: '#1e293b' }}>No Hubs Detected</h4>
                                                        <p style={{ margin: '4px 0 0', fontSize: '0.875rem' }}>The mission coordinate database is currently empty for this sector.</p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                }

                                return filtered.map(l => (
                                    <motion.tr
                                        key={l.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        layout
                                    >
                                        <td>
                                            <div className="location-info">
                                                <span className="city-name">{l.city}</span>
                                                <span className="country-name" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Globe size={10} /> {l.country}
                                                </span>
                                            </div>
                                        </td>
                                        <td><span className="code-pill">{l.airport_code}</span></td>
                                        <td style={{ fontWeight: 600, color: '#475569' }}>
                                            {isOrigin ? <PlaneTakeoff size={14} style={{ marginRight: '8px', opacity: 0.5 }} /> : <PlaneLanding size={14} style={{ marginRight: '8px', opacity: 0.5 }} />}
                                            {l.airport_name}
                                        </td>
                                        <td>{l.country}</td>
                                        <td>
                                            <span className={`status-badge ${l.status === 'Active' ? 'status-active' : 'status-inactive'}`}>
                                                {l.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="actions-cell">
                                                <button className="btn-action" onClick={() => { setModal({ type: 'EDIT', data: l }); }}><Edit2 size={16} /></button>
                                                <button className="btn-action delete" onClick={() => handleDelete(l.id)}><Trash2 size={16} /></button>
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
                title={modal.type === 'ADD' ? `Define ${type} Hub` : `Update Hub Protocol`}
                footer={(
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem' }}>
                        <button className="btn btn-outline" onClick={() => setModal({ type: null })}>Discard</button>
                        <button type="submit" form="locForm" className="btn btn-primary" style={{ background: isOrigin ? '#3b82f6' : '#10b981', borderColor: isOrigin ? '#3b82f6' : '#10b981' }}>Synchronize Node</button>
                    </div>
                )}
            >
                {modal.type && <LocationEditForm
                    modalType={modal.type}
                    initialData={modal.data}
                    onSave={handleSave}
                    onCancel={() => setModal({ type: null })}
                />}
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
                confirmLabel="Decommission Hub"
            />
        </div>
    );
};

export default LocationsPage;
