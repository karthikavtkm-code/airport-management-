import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, LayoutGrid, CheckCircle, AlertTriangle } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { moduleConfigs } from '../configs/moduleConfigs';
import './FleetShared.css'; // Shared styles

const ResourceEditForm = ({ config, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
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
        <form id="resourceForm" onSubmit={handleSubmit}>
            <div className="form-grid">
                {config.fields.map((f, idx) => (
                    <div className="form-group" key={f.name}>
                        <label>{f.label}</label>
                        {f.type === 'select' ? (
                            <select
                                value={localData[f.name] || ''}
                                onChange={e => handleChange(f.name, e.target.value)}
                            >
                                <option value="">Select {f.label}</option>
                                {f.options.map(opt => <option key={opt}>{opt}</option>)}
                            </select>
                        ) : (
                            <input
                                type={f.type || 'text'}
                                placeholder={f.placeholder || ''}
                                required={f.required}
                                value={localData[f.name] || ''}
                                onChange={e => handleChange(f.name, e.target.value)}
                                onMouseDown={e => e.stopPropagation()}
                                onClick={e => e.stopPropagation()}
                                autoFocus={idx === 0}
                            />
                        )}
                    </div>
                ))}
            </div>
        </form>
    );
};

const UniversalResourcePage = ({ type }) => {
    const config = moduleConfigs[type];

    if (!config) return <div style={{ padding: '2rem' }}>Module configuration not found for: {type}</div>;

    const [list, setList] = useState([]);
    const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ type: null, data: null });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });
    const { subscribe } = useSocket();
    const { info } = useNotification();

    useEffect(() => {
        fetchData();
        fetchStats();
    }, [type]); // Refetch when type changes

    // WebSocket Listeners
    useEffect(() => {
        if (!!modal.type) return; // PAUSE WHILE MODAL IS OPEN

        const resourceName = config.resource;
        const cleanup1 = subscribe(`resource_created_${resourceName}`, () => {
            fetchData();
            fetchStats();
            info(`New ${type} added to system.`);
        });
        const cleanup2 = subscribe(`resource_updated_${resourceName}`, () => {
            fetchData();
            fetchStats();
            info(`${type} record updated.`);
        });
        const cleanup3 = subscribe(`resource_deleted_${resourceName}`, () => {
            fetchData();
            fetchStats();
            info(`${type} removed from system.`);
        });

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
        };
    }, [subscribe, type, config.resource, info, modal.type]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:5000/api/resources/${config.resource}`);
            setList(res.data);
            setLoading(false);
        } catch (e) { console.error(e); setLoading(false); }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/resources/${config.resource}/summary`);
            setStats(res.data);
        } catch (e) { console.error(e); }
    };

    const handleSave = async (finalData) => {
        const actionText = modal.type === 'ADD' ? 'create' : 'update';

        setConfirmModal({
            isOpen: true,
            type: 'info',
            title: `Confirm ${modal.type === 'ADD' ? 'Creation' : 'Update'}`,
            message: `Are you sure you want to ${actionText} this ${type.toLowerCase()}?`,
            onConfirm: async () => {
                try {
                    setConfirmModal(prev => ({ ...prev, loading: true }));
                    if (modal.type === 'ADD') await axios.post(`http://localhost:5000/api/resources/${config.resource}`, finalData);
                    else await axios.put(`http://localhost:5000/api/resources/${config.resource}/${modal.data.id}`, finalData);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    fetchData(); fetchStats(); setModal({ type: null });
                } catch (e) {
                    console.error(e);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    alert('Error saving');
                }
            }
        });
    };

    const handleDelete = async (id) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Confirm Delete',
            message: `Are you sure you want to delete this ${type.toLowerCase()}? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    setConfirmModal(prev => ({ ...prev, loading: true }));
                    await axios.delete(`http://localhost:5000/api/resources/${config.resource}/${id}`);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    fetchData(); fetchStats();
                } catch (e) {
                    console.error(e);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    alert('Delete failed.');
                }
            }
        });
    };

    const StatusBadge = ({ status }) => {
        if (!status) return null;
        const s = status.toLowerCase();
        let className = 'off-duty'; // default gray
        if (['active', 'open', 'confirmed', 'found', 'on duty'].includes(s)) className = 'on-duty'; // green
        if (['inactive', 'closed', 'cancelled', 'lost', 'offline', 'critical'].includes(s)) className = 'cancelled'; // red
        if (['maintenance', 'busy', 'delayed'].includes(s)) className = 'on-leave'; // yellow
        return <span className={`status-badge ${className}`}>{status}</span>;
    };

    // Don't render table for Passengers type
    if (type === 'Passengers') {
        return <div className="fleet-page" style={{ paddingTop: '1rem' }}></div>;
    }

    return (
        <div className="fleet-page" style={{ paddingTop: '1rem' }}>
            {list.length > 0 && (
                <div className="table-container">
                    <table className="fleet-table premium-table">
                        <thead>
                            <tr>
                                {config.columns.map(c => <th key={c.key}>{c.label}</th>)}
                                <th style={{ textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const filteredList = list.filter(row =>
                                    Object.values(row).some(val =>
                                        String(val).toLowerCase().includes(searchTerm.toLowerCase())
                                    )
                                );

                                return filteredList.length > 0 ? (
                                    filteredList.map(row => (
                                        <tr key={row.id}>
                                            {config.columns.map(c => (
                                                <td key={c.key}>
                                                    {c.type === 'badge' ? <StatusBadge status={row[c.key]} /> : (
                                                        c.key === config.columns[0].key ? <strong>{row[c.key]}</strong> : row[c.key]
                                                    )}
                                                </td>
                                            ))}
                                            <td>
                                                <div className="action-buttons-central">
                                                    <button
                                                        className="btn-icon-premium edit"
                                                        onClick={() => setModal({ type: 'EDIT', data: row })}
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                    <button
                                                        className="btn-icon-premium delete"
                                                        onClick={() => handleDelete(row.id)}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={config.columns.length} className="empty-cell">
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem' }}>
                                                <Search size={48} color="var(--text-muted)" style={{ opacity: 0.5 }} />
                                                <div style={{ textAlign: 'center' }}>
                                                    <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>No results found</h3>
                                                    <p style={{ color: 'var(--text-muted)' }}>
                                                        No matches found for "{searchTerm}".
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
                title={`${modal.type === 'ADD' ? 'Add' : 'Edit'} ${type}`}
                footer={(
                    <>
                        <button className="btn btn-outline" onClick={() => setModal({ type: null })}>Cancel</button>
                        <button type="submit" form="resourceForm" className="btn btn-primary">Save Changes</button>
                    </>
                )}
            >
                {modal.type && <ResourceEditForm
                    config={config}
                    initialData={modal.data}
                    onSave={handleSave}
                    onCancel={() => setModal({ type: null })}
                />}
            </Modal>
            <ConfirmationModal
                {...confirmModal}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            />
        </div>
    );
};

export default UniversalResourcePage;
