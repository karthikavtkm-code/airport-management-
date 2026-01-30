import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Shield, Plus, Edit2, Trash2, Search, Key, Lock, CheckCircle, XCircle,
    Settings, RefreshCw, AlertCircle, ToggleLeft, ToggleRight
} from 'lucide-react';
import Modal from '../components/Modal';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import './PermissionManagement.css';

const PermissionManagement = () => {
    const [permissions, setPermissions] = useState([]);
    const [filteredPermissions, setFilteredPermissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'delete', 'assign'
    const [selectedPermission, setSelectedPermission] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        module: '',
        description: '',
        status: 'Active'
    });

    // Role assignment state
    const [roles, setRoles] = useState([]);
    const [rolePermissions, setRolePermissions] = useState({});

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        assigned: 0
    });

    // Available modules
    const modules = [
        'Users',
        'Roles',
        'Permissions',
        'Flights',
        'Operations',
        'Ground Operations',
        'Passengers',
        'Booking',
        'Reports',
        'Settings',
        'Security',
        'Maintenance'
    ];

    const { subscribe, emit, connected } = useSocket();
    const { info, error: notifyError } = useNotification();

    const fetchPermissions = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_resources', { resourceType: 'permissions' });
    }, [emit, connected]);

    const fetchRoles = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_resources', { resourceType: 'roles' });
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchPermissions();
            fetchRoles();
        }
    }, [connected, fetchPermissions, fetchRoles]);

    // WebSocket Real-time Listeners
    useEffect(() => {
        if (modalOpen) return; // PAUSE WHILE MODAL IS OPEN

        const cleanup_data = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === 'permissions') {
                setPermissions(data || []);
                calculateStats(data || []);
                setLoading(false);
            }
            if (resourceType === 'roles') {
                setRoles(data || []);
            }
        });

        const cleanup1 = subscribe('resource_created_permissions', fetchPermissions);
        const cleanup2 = subscribe('resource_updated_permissions', fetchPermissions);
        const cleanup3 = subscribe('resource_deleted_permissions', fetchPermissions);

        return () => {
            if (cleanup_data) cleanup_data();
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
        };
    }, [subscribe, fetchPermissions, modalOpen]);

    useEffect(() => {
        applyFilters();
    }, [permissions, searchTerm]);



    const calculateStats = (permData) => {
        const totalAssigned = permData.reduce((sum, perm) => sum + (perm.assignedRoles || 0), 0);
        setStats({
            total: permData.length,
            active: permData.filter(p => p.status === 'Active').length,
            inactive: permData.filter(p => p.status === 'Inactive').length,
            assigned: totalAssigned
        });
    };

    const applyFilters = () => {
        let filtered = [...permissions];

        if (searchTerm) {
            filtered = filtered.filter(perm =>
                perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                perm.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
                perm.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredPermissions(filtered);
    };

    const openAddModal = () => {
        setModalType('add');
        setFormData({
            name: '',
            module: '',
            description: '',
            status: 'Active'
        });
        setModalOpen(true);
    };

    const openEditModal = (permission) => {
        setModalType('edit');
        setSelectedPermission(permission);
        setFormData({
            name: permission.name,
            module: permission.module,
            description: permission.description,
            status: permission.status
        });
        setModalOpen(true);
    };

    const openDeleteModal = (permission) => {
        setModalType('delete');
        setSelectedPermission(permission);
        setModalOpen(true);
    };

    const openAssignModal = (permission) => {
        setModalType('assign');
        setSelectedPermission(permission);
        // Initialize role permissions (mock data)
        const initialRolePerms = {};
        roles.forEach(role => {
            initialRolePerms[role.id] = Math.random() > 0.5; // Random for demo
        });
        setRolePermissions(initialRolePerms);
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'add') {
                await axios.post('http://localhost:5000/api/permissions', formData);
            } else if (modalType === 'edit') {
                await axios.put(`http://localhost:5000/api/permissions/${selectedPermission.id}`, formData);
            } else if (modalType === 'delete') {
                await axios.delete(`http://localhost:5000/api/permissions/${selectedPermission.id}`);
            } else if (modalType === 'assign') {
                await axios.put(`http://localhost:5000/api/permissions/${selectedPermission.id}/roles`, { rolePermissions });
            }
            setModalOpen(false);
            fetchPermissions();
        } catch (error) {
            console.error('Operation failed:', error);
            alert('Operation failed. Please try again.');
        }
    };

    const toggleRolePermission = (roleId) => {
        setRolePermissions(prev => ({
            ...prev,
            [roleId]: !prev[roleId]
        }));
    };

    const renderModalContent = () => {
        if (modalType === 'delete') {
            return (
                <div className="confirmation-modal">
                    <div className="confirmation-icon delete">
                        <Trash2 size={48} />
                    </div>
                    <h3>Delete Permission?</h3>
                    <p>
                        Are you sure you want to delete <strong>{selectedPermission?.name}</strong>?
                        This permission is currently assigned to <strong>{selectedPermission?.assignedRoles || 0} roles</strong>.
                    </p>
                    <div className="warning-box">
                        <AlertCircle size={16} />
                        <span>This action cannot be undone!</span>
                    </div>
                </div>
            );
        }

        if (modalType === 'assign') {
            return (
                <div className="assign-permissions">
                    <div className="assign-header">
                        <Key size={24} />
                        <div>
                            <h4>Assign "{selectedPermission?.name}" to Roles</h4>
                            <p>Toggle to allow or block this permission for each role</p>
                        </div>
                    </div>
                    <div className="role-permission-list">
                        {roles.map(role => (
                            <div key={role.id} className="role-permission-item">
                                <div className="role-info">
                                    <Shield size={18} />
                                    <span className="role-name">{role.name}</span>
                                </div>
                                <button
                                    className={`toggle-btn ${rolePermissions[role.id] ? 'allowed' : 'blocked'}`}
                                    onClick={() => toggleRolePermission(role.id)}
                                >
                                    {rolePermissions[role.id] ? (
                                        <>
                                            <ToggleRight size={20} />
                                            <span>Allowed</span>
                                        </>
                                    ) : (
                                        <>
                                            <ToggleLeft size={20} />
                                            <span>Blocked</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <form onSubmit={handleSubmit} className="permission-form">
                <div className="form-group">
                    <label>Permission Name *</label>
                    <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. View Users"
                    />
                </div>

                <div className="form-group">
                    <label>Module *</label>
                    <select
                        required
                        value={formData.module}
                        onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                    >
                        <option value="">Select Module</option>
                        {modules.map(mod => (
                            <option key={mod} value={mod}>{mod}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group full-width">
                    <label>Description *</label>
                    <textarea
                        required
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe what this permission allows"
                    />
                </div>

                <div className="form-group">
                    <label>Status *</label>
                    <select
                        required
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>
            </form>
        );
    };

    const renderModalFooter = () => {
        return (
            <>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                    Cancel
                </button>
                <button
                    type="button"
                    className={`btn ${modalType === 'delete' ? 'btn-danger' : 'btn-primary'}`}
                    onClick={handleSubmit}
                >
                    {modalType === 'add' && 'Create Permission'}
                    {modalType === 'edit' && 'Update Permission'}
                    {modalType === 'delete' && 'Yes, Delete'}
                    {modalType === 'assign' && 'Save Assignments'}
                </button>
            </>
        );
    };

    return (
        <div className="permission-management">
            {/* Header Actions Only */}
            <div className="page-header" style={{ justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <div className="header-actions">
                    <button className="btn btn-primary" onClick={openAddModal}>
                        <Plus size={18} />
                        Add Permission
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon total">
                        <Key size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Total Permissions</div>
                        <div className="stat-value">{stats.total}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon active">
                        <CheckCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Active</div>
                        <div className="stat-value">{stats.active}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon inactive">
                        <XCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Inactive</div>
                        <div className="stat-value">{stats.inactive}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon assigned">
                        <Shield size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Total Assignments</div>
                        <div className="stat-value">{stats.assigned}</div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="search-section">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search permissions by name, module, or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Permissions Table */}
            <div className="permissions-table-card">
                <div className="card-header">
                    <h3>Permissions Directory</h3>
                    <span className="result-count">{filteredPermissions.length} permissions</span>
                </div>

                <div className="table-container">
                    <table className="permissions-table">
                        <thead>
                            <tr>
                                <th>Permission ID</th>
                                <th>Permission Name</th>
                                <th>Module</th>
                                <th>Description</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="loading-cell">Loading permissions...</td>
                                </tr>
                            ) : filteredPermissions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="empty-cell">No permissions found</td>
                                </tr>
                            ) : (
                                filteredPermissions.map(permission => (
                                    <tr key={permission.id}>
                                        <td>
                                            <span className="permission-id">#{permission.id.toString().padStart(3, '0')}</span>
                                        </td>
                                        <td>
                                            <div className="permission-name-cell">
                                                <div className="permission-icon">
                                                    <Lock size={16} />
                                                </div>
                                                <span className="permission-name">{permission.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="module-badge">{permission.module}</span>
                                        </td>
                                        <td>
                                            <span className="permission-description">{permission.description}</span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${permission.status.toLowerCase()}`}>
                                                {permission.status === 'Active' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                {permission.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="action-btn assign"
                                                    onClick={() => openAssignModal(permission)}
                                                    title="Assign to Roles"
                                                >
                                                    <Shield size={14} />
                                                </button>
                                                <button
                                                    className="action-btn edit"
                                                    onClick={() => openEditModal(permission)}
                                                    title="Edit Permission"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    className="action-btn delete"
                                                    onClick={() => openDeleteModal(permission)}
                                                    title="Delete Permission"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Role-Permission Assignment Section */}
            <div className="permissions-table-card" style={{ marginTop: '2rem' }}>
                <div className="card-header">
                    <h3>Assign Permissions to Roles</h3>
                    <span className="result-count">{roles.length} roles</span>
                </div>
                <div style={{ padding: '1.75rem' }}>
                    <p className="subtitle" style={{ marginBottom: '1.5rem' }}>
                        Manage which permissions are assigned to each role. Click on any role to toggle permissions.
                    </p>
                    <div className="role-permission-list">
                        {roles.map(role => {
                            // For demo purposes, show some mock assigned permissions
                            const mockAssignedCount = Math.floor(Math.random() * 10) + 5;
                            return (
                                <div key={role.id} className="role-permission-item">
                                    <div className="role-info">
                                        <Shield size={20} />
                                        <div>
                                            <div className="role-name">{role.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                {mockAssignedCount} permissions assigned
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn btn-outline"
                                            style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                                            onClick={() => {
                                                // This would open a modal or expand to show all permissions
                                                alert(`View/Edit permissions for ${role.name}`);
                                            }}
                                        >
                                            <Settings size={14} />
                                            Manage Permissions
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={
                    modalType === 'add' ? 'Add New Permission' :
                        modalType === 'edit' ? 'Edit Permission' :
                            modalType === 'delete' ? 'Delete Permission' :
                                'Assign Permission to Roles'
                }
                footer={renderModalFooter()}
                wide={modalType === 'assign'}
            >
                {renderModalContent()}
            </Modal>
        </div>
    );
};

export default PermissionManagement;
