import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit2, Trash2, Eye, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from './ConfirmationModal';
import BackButton from './BackButton';
import './StandardPage.css';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';

const StandardPage = ({
    title,
    apiEndpoint,
    columns,
    formFields,
    searchPlaceholder = "Search...",
    customActions = null,
    onViewDetails = null,
    onBack = null,
    moduleName = null // Optional override for RBAC
}) => {
    const { user } = useAuth();
    const activeModule = moduleName || title;

    const canCreate = hasPermission(user, activeModule, 'create');
    const canUpdate = hasPermission(user, activeModule, 'update');
    const canDelete = hasPermission(user, activeModule, 'delete');

    const [data, setData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'delete', 'view'
    const [selectedItem, setSelectedItem] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    // Form state
    const [formData, setFormData] = useState({});

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [data, searchTerm]);

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        const resource = apiEndpoint.split('/').pop();
        emit('request_resources', { resourceType: resource });
    }, [apiEndpoint, emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchData();
        }
    }, [connected, fetchData]);

    const applyFilters = () => {
        let filtered = [...data];

        if (searchTerm) {
            filtered = filtered.filter(item => {
                return Object.values(item).some(value =>
                    String(value).toLowerCase().includes(searchTerm.toLowerCase())
                );
            });
        }

        setFilteredData(filtered);
    };

    const initializeFormData = () => {
        const initialData = {};
        formFields.forEach(field => {
            initialData[field.name] = field.defaultValue || '';
        });
        return initialData;
    };

    const openAddModal = () => {
        if (!canCreate) return;
        setModalType('add');
        setFormData(initializeFormData());
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        if (!canUpdate) return openViewModal(item);
        setModalType('edit');
        setSelectedItem(item);
        setFormData({ ...item }); // Load all existing data
        setModalOpen(true);
    };
    const openDeleteModal = (item) => {
        if (!canDelete) return;
        setModalType('delete');
        setSelectedItem(item);
        setModalOpen(true);
    };

    const openViewModal = (item) => {
        if (onViewDetails) {
            onViewDetails(item);
        } else {
            setModalType('view');
            setSelectedItem(item);
            setModalOpen(true);
        }
    };

    const { success, error, warning } = useNotification();
    const { subscribe, emit, connected } = useSocket();

    // WebSocket Real-time Listeners
    useEffect(() => {
        if (modalOpen) return; // PAUSE WHILE MODAL IS OPEN

        const resource = apiEndpoint.split('/').pop();

        const cleanup_data = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === resource) {
                setData(data || []);
                setLoading(false);
            }
        });

        const cleanup1 = subscribe(`resource_created_${resource}`, fetchData);
        const cleanup2 = subscribe(`resource_updated_${resource}`, fetchData);
        const cleanup3 = subscribe(`resource_deleted_${resource}`, fetchData);
        const cleanup4 = subscribe('summary_updated', (data) => {
            if (data.resource === resource) fetchData();
        });

        return () => {
            if (cleanup_data) cleanup_data();
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [apiEndpoint, subscribe, modalOpen, fetchData]);

    const handleSubmitWithData = async (finalData) => {
        const actionText = modalType === 'add' ? 'create' : 'update';

        setConfirmModal({
            isOpen: true,
            type: 'info',
            title: `Confirm ${modalType === 'add' ? 'Creation' : 'Update'}`,
            message: `Are you sure you want to ${actionText} this ${title.slice(0, -1).toLowerCase()}?`,
            confirmLabel: modalType === 'add' ? 'Yes, Create' : 'Yes, Update',
            onConfirm: async () => {
                try {
                    setConfirmModal(prev => ({ ...prev, loading: true }));
                    if (modalType === 'add') {
                        await axios.post(`http://localhost:5000${apiEndpoint}`, finalData);
                        success(`${title.slice(0, -1)} created successfully!`);
                    } else if (modalType === 'edit') {
                        await axios.put(`http://localhost:5000${apiEndpoint}/${selectedItem.id}`, finalData);
                        success(`${title.slice(0, -1)} updated successfully!`);
                    }
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    setModalOpen(false);
                    fetchData();
                } catch (err) {
                    console.error('Operation failed:', err);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    error(`Failed to ${actionText} ${title.slice(0, -1).toLowerCase()}. Please try again.`);
                }
            }
        });
    };

    const confirmDelete = (item) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete Confirmation',
            message: `Are you sure you want to delete "${item.name || item.id}"? This action is permanent and cannot be undone.`,
            confirmLabel: 'Yes, Delete Permanently',
            onConfirm: async () => {
                try {
                    setConfirmModal(prev => ({ ...prev, loading: true }));
                    await axios.delete(`http://localhost:5000${apiEndpoint}/${item.id}`);
                    success(`${title.slice(0, -1)} deleted successfully.`);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    fetchData();
                } catch (err) {
                    console.error('Delete failed:', err);
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    error('Failed to delete the record. It might be linked to other data.');
                }
            }
        });
    };

    const StandardForm = ({ fields, initialData, modalType, onSubmit }) => {
        const [localData, setLocalData] = useState({ ...initialData });

        const handleChange = (name, value) => {
            setLocalData(prev => ({ ...prev, [name]: value }));
        };

        const handleLocalSubmit = (e) => {
            if (e) e.preventDefault();
            onSubmit(localData);
        };

        return (
            <form id="standardForm" onSubmit={handleLocalSubmit} className="standard-form">
                <div className="form-grid">
                    {fields.map(field => {
                        const { name, label, type, options, required } = field;
                        const value = localData[name] || '';

                        return (
                            <div key={name} className="form-group">
                                <label>{label} {required && '*'}</label>
                                {type === 'select' ? (
                                    <select
                                        required={required}
                                        value={value}
                                        onChange={(e) => handleChange(name, e.target.value)}
                                        onMouseDown={e => e.stopPropagation()}
                                        onClick={e => e.stopPropagation()}
                                        disabled={modalType === 'view'}
                                    >
                                        <option value="">Select {label}</option>
                                        {options.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : type === 'textarea' ? (
                                    <textarea
                                        required={required}
                                        rows="3"
                                        value={value}
                                        onChange={(e) => handleChange(name, e.target.value)}
                                        onMouseDown={e => e.stopPropagation()}
                                        onClick={e => e.stopPropagation()}
                                        placeholder={`Enter ${label.toLowerCase()}`}
                                        disabled={modalType === 'view'}
                                    />
                                ) : (
                                    <input
                                        type={type || 'text'}
                                        required={required}
                                        value={value}
                                        onChange={(e) => handleChange(name, e.target.value)}
                                        onMouseDown={e => e.stopPropagation()}
                                        onClick={e => e.stopPropagation()}
                                        placeholder={`Enter ${label.toLowerCase()}`}
                                        disabled={modalType === 'view'}
                                        autoFocus={fields[0].name === name}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </form>
        );
    };

    const renderModalContent = () => {
        if (modalType === 'delete') {
            return (
                <div className="confirmation-modal">
                    <div className="confirmation-icon delete">
                        <Trash2 size={48} />
                    </div>
                    <h3>Delete Item?</h3>
                    <p>Are you sure you want to delete this item? This action cannot be undone.</p>
                </div>
            );
        }

        if (modalType === 'view' && selectedItem) {
            return (
                <div className="view-details">
                    {columns.map(col => (
                        <div key={col.key} className="detail-row">
                            <span className="detail-label">{col.label}:</span>
                            <span className="detail-value">{selectedItem[col.key]}</span>
                        </div>
                    ))}
                </div>
            );
        }

        return (
            <StandardForm
                fields={formFields}
                initialData={formData}
                modalType={modalType}
                onSubmit={handleSubmitWithData}
            />
        );
    };

    const renderModalFooter = () => {
        return (
            <>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                    {modalType === 'view' ? 'Close' : 'Cancel'}
                </button>
                {modalType !== 'view' && (
                    <button
                        type="submit"
                        form="standardForm"
                        className={`btn ${modalType === 'delete' ? 'btn-danger' : 'btn-primary'}`}
                    >
                        {modalType === 'add' && 'Create'}
                        {modalType === 'edit' && 'Update'}
                        {modalType === 'delete' && 'Delete'}
                    </button>
                )}
            </>
        );
    };

    return (
        <div className="standard-page">
            <header className="page-header-premium" style={{ marginBottom: '2rem' }}>
                {onBack && (
                    <div style={{ marginBottom: '1rem' }}>
                        <BackButton onClick={onBack} />
                    </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <h1 style={{ margin: 0 }}>{title}</h1>
                    {canCreate && (
                        <button className="btn btn-add" onClick={openAddModal}>
                            <Plus size={18} />
                            <span>Add New {title.slice(0, -1)}</span>
                        </button>
                    )}
                </div>

                <div className="summary-cards-grid" style={{ margin: 0 }}>
                    <div className="summary-card blue">
                        <div className="card-title"><span>Total {title}</span><RefreshCw size={18} /></div>
                        <div className="card-value">{data.length}</div>
                    </div>
                </div>
            </header>

            {data.length > 0 && (
                <div className="table-card">
                    <div className="top-bar-actions" style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder={searchPlaceholder}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="btn btn-outline" onClick={fetchData}>
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                    </div>
                    <div className="table-container">
                        <table className="standard-table">
                            <thead>
                                <tr>
                                    {columns.map(col => (
                                        <th key={col.key}>{col.label}</th>
                                    ))}
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={columns.length + 1} className="loading-cell">
                                            <div className="flex-center" style={{ flexDirection: 'column', gap: '1rem', padding: '2rem' }}>
                                                <RefreshCw className="spin" size={24} />
                                                Loading...
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredData.length > 0 ? (
                                    filteredData.map((item, index) => (
                                        <tr key={item.id || index}>
                                            {columns.map(col => (
                                                <td key={col.key}>
                                                    {col.render ? col.render(item[col.key], item) : item[col.key]}
                                                </td>
                                            ))}
                                            <td>
                                                <div className="action-buttons-central">
                                                    {canUpdate ? (
                                                        <button className="btn-icon-premium edit" onClick={() => openEditModal(item)} data-tooltip="Edit Record">
                                                            <Edit2 size={14} />
                                                        </button>
                                                    ) : (
                                                        <button className="btn-icon-premium view" onClick={() => openViewModal(item)} data-tooltip="View Details">
                                                            <Eye size={14} />
                                                        </button>
                                                    )}

                                                    {canDelete && (
                                                        <button className="btn-icon-premium delete" onClick={() => confirmDelete(item)} data-tooltip="Delete Record">
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={columns.length + 1} className="empty-cell">
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem' }}>
                                                <Search size={48} color="var(--text-muted)" style={{ opacity: 0.5 }} />
                                                <div style={{ textAlign: 'center' }}>
                                                    <h3 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                                                        {searchTerm ? 'No results found' : 'No records available'}
                                                    </h3>
                                                    <p style={{ color: 'var(--text-muted)' }}>
                                                        {searchTerm
                                                            ? `No matches found for "${searchTerm}". Try checking for typos or using different keywords.`
                                                            : 'There are no records to display at this time.'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {/* Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={
                    modalType === 'add' ? `Add New ${title.slice(0, -1)}` :
                        modalType === 'edit' ? `Edit ${title.slice(0, -1)}` :
                            modalType === 'delete' ? `Delete ${title.slice(0, -1)}` :
                                `View ${title.slice(0, -1)} Details`
                }
                footer={renderModalFooter()}
            >
                {renderModalContent()}
            </Modal>
            {/* Confirmation Modal */}
            <ConfirmationModal
                {...confirmModal}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            />
        </div>
    );
};


export default StandardPage;
