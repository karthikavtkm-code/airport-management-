import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Shield, Plus, Edit2, Trash2, Search, Users, CheckCircle, XCircle,
    Key, Lock, Settings, Activity, TrendingUp, Eye, AlertCircle
} from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import { hasPermission } from '../utils/rbac';
import './RoleManagement.css';

const RoleManagement = () => {
    const { user } = useAuth();
    const { success, error, info } = useNotification();
    const canCreate = hasPermission(user, 'Roles', 'create');
    const canUpdate = hasPermission(user, 'Roles', 'edit'); // 'Edit' is the permission name
    const canDelete = hasPermission(user, 'Roles', 'delete');
    const canManagePerms = hasPermission(user, 'Action Control', 'edit');
    const { subscribe, emit, connected } = useSocket();

    const [roles, setRoles] = useState([]);
    const [filteredRoles, setFilteredRoles] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'delete', 'permissions'
    const [selectedRole, setSelectedRole] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'Active'
    });

    // Permissions state
    const [permissions, setPermissions] = useState({
        users: { view: false, create: false, edit: false, delete: false },
        roles: { view: false, create: false, edit: false, delete: false },
        flights: { view: false, create: false, edit: false, delete: false },
        operations: { view: false, create: false, edit: false, delete: false },
        groundOps: { view: false, create: false, edit: false, delete: false },
        passengers: { view: false, create: false, edit: false, delete: false },
        reports: { view: false, create: false, edit: false, delete: false },
        settings: { view: false, create: false, edit: false, delete: false }
    });

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        usersAssigned: 0
    });

    const fetchRoles = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_resources', { resourceType: 'roles' });
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchRoles();
        }
    }, [connected, fetchRoles]);

    // WebSocket Real-time Listeners
    useEffect(() => {
        if (modalOpen) return; // PAUSE WHILE MODAL IS OPEN

        const cleanup_data = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === 'roles') {
                setRoles(data || []);
                calculateStats(data || []);
                setLoading(false);
            }
        });

        const cleanup1 = subscribe('resource_created_roles', fetchRoles);
        const cleanup2 = subscribe('resource_updated_roles', fetchRoles);
        const cleanup3 = subscribe('resource_deleted_roles', fetchRoles);
        const cleanup4 = subscribe('permissions_updated', fetchRoles);

        return () => {
            if (cleanup_data) cleanup_data();
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [subscribe, fetchRoles, modalOpen]);

    useEffect(() => {
        applyFilters();
    }, [roles, searchTerm]);


    const calculateStats = (roleData) => {
        const totalUsers = roleData.reduce((sum, role) => sum + (role.usersCount || 0), 0);
        setStats({
            total: roleData.length,
            active: roleData.filter(r => r.status === 'Active').length,
            inactive: roleData.filter(r => r.status === 'Inactive').length,
            usersAssigned: totalUsers
        });
    };

    const applyFilters = () => {
        let filtered = [...roles];

        if (searchTerm) {
            filtered = filtered.filter(role =>
                role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                role.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredRoles(filtered);
    };

    const openAddModal = () => {
        setModalType('add');
        setFormData({
            name: '',
            description: '',
            status: 'Active'
        });
        resetPermissions();
        setModalOpen(true);
    };

    const openEditModal = (role) => {
        setModalType('edit');
        setSelectedRole(role);
        setFormData({
            name: role.name,
            description: role.description,
            status: role.status
        });
        // Load role permissions (mock for now)
        loadRolePermissions(role);
        setModalOpen(true);
    };

    const openDeleteModal = (role) => {
        setModalType('delete');
        setSelectedRole(role);
        setModalOpen(true);
    };

    const openPermissionsModal = (role) => {
        setModalType('permissions');
        setSelectedRole(role);
        loadRolePermissions(role);
        setModalOpen(true);
    };

    const loadRolePermissions = (role) => {
        // Mock permission loading based on role
        const rolePermissions = {
            'Super Admin': {
                users: { view: true, create: true, edit: true, delete: true },
                roles: { view: true, create: true, edit: true, delete: true },
                flights: { view: true, create: true, edit: true, delete: true },
                operations: { view: true, create: true, edit: true, delete: true },
                groundOps: { view: true, create: true, edit: true, delete: true },
                passengers: { view: true, create: true, edit: true, delete: true },
                reports: { view: true, create: true, edit: true, delete: true },
                settings: { view: true, create: true, edit: true, delete: true }
            },
            'Admin': {
                users: { view: true, create: true, edit: true, delete: false },
                roles: { view: true, create: false, edit: false, delete: false },
                flights: { view: true, create: true, edit: true, delete: false },
                operations: { view: true, create: true, edit: true, delete: false },
                groundOps: { view: true, create: true, edit: true, delete: false },
                passengers: { view: true, create: true, edit: true, delete: false },
                reports: { view: true, create: true, edit: false, delete: false },
                settings: { view: true, create: false, edit: true, delete: false }
            },
            'Manager': {
                users: { view: true, create: false, edit: false, delete: false },
                roles: { view: true, create: false, edit: false, delete: false },
                flights: { view: true, create: true, edit: true, delete: false },
                operations: { view: true, create: true, edit: true, delete: false },
                groundOps: { view: true, create: true, edit: true, delete: false },
                passengers: { view: true, create: true, edit: true, delete: false },
                reports: { view: true, create: true, edit: false, delete: false },
                settings: { view: false, create: false, edit: false, delete: false }
            },
            'Pilot': {
                users: { view: false, create: false, edit: false, delete: false },
                roles: { view: false, create: false, edit: false, delete: false },
                flights: { view: true, create: false, edit: true, delete: false },
                operations: { view: true, create: false, edit: false, delete: false },
                groundOps: { view: true, create: false, edit: false, delete: false },
                passengers: { view: true, create: false, edit: false, delete: false },
                reports: { view: true, create: false, edit: false, delete: false },
                settings: { view: false, create: false, edit: false, delete: false }
            }
        };

        setPermissions(rolePermissions[role.name] || resetPermissions());
    };

    const resetPermissions = () => {
        const emptyPerms = {
            users: { view: false, create: false, edit: false, delete: false },
            roles: { view: false, create: false, edit: false, delete: false },
            flights: { view: false, create: false, edit: false, delete: false },
            operations: { view: false, create: false, edit: false, delete: false },
            groundOps: { view: false, create: false, edit: false, delete: false },
            passengers: { view: false, create: false, edit: false, delete: false },
            reports: { view: false, create: false, edit: false, delete: false },
            settings: { view: false, create: false, edit: false, delete: false }
        };
        setPermissions(emptyPerms);
        return emptyPerms;
    };

    const handlePermissionChange = (module, action) => {
        setPermissions(prev => ({
            ...prev,
            [module]: {
                ...prev[module],
                [action]: !prev[module][action]
            }
        }));
    };

    const handleDeleteRole = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/roles/${id}`);
            success(`Role deleted successfully from system.`);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            fetchRoles();
        } catch (error) {
            console.error('Delete failed:', error);
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Security Exception',
                message: 'Critical failure: Could not delete the security role. Existing user dependencies or system locks may be active.'
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalType === 'add') {
                await axios.post('http://localhost:5000/api/roles', { ...formData, permissions });
                success(`New role "${formData.name}" initialized.`);
            } else if (modalType === 'edit') {
                await axios.put(`http://localhost:5000/api/roles/${selectedRole.id}`, { ...formData, permissions });
                success(`Role configuration updated.`);
            } else if (modalType === 'permissions') {
                await axios.put(`http://localhost:5000/api/roles/${selectedRole.id}/permissions`, { permissions });
                success('Permission manifest synchronized.');
            }
            setModalOpen(false);
            fetchRoles();
        } catch (error) {
            console.error('Operation failed:', error);
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Update Failed',
                message: 'Permission synchronization error. The system was unable to commit changes to the role manifest.'
            });
        }
    };

    const renderModalContent = () => {
        if (modalType === 'delete') {
            return (
                <div className="confirmation-modal">
                    <div className="confirmation-icon delete">
                        <Trash2 size={48} />
                    </div>
                    <h3>Delete Role?</h3>
                    <p>
                        Are you sure you want to delete <strong>{selectedRole?.name}</strong>?
                        This will affect <strong>{selectedRole?.usersCount || 0} users</strong> assigned to this role.
                    </p>
                    <div className="warning-box">
                        <AlertCircle size={16} />
                        <span>This action cannot be undone!</span>
                    </div>
                </div>
            );
        }

        if (modalType === 'permissions') {
            return (
                <div className="permissions-editor">
                    <div className="permissions-header">
                        <Shield size={24} />
                        <div>
                            <h4>Configure Permissions for {selectedRole?.name}</h4>
                            <p>Select the actions this role can perform</p>
                        </div>
                    </div>
                    <div className="permissions-grid">
                        {Object.keys(permissions).map(module => (
                            <div key={module} className="permission-module">
                                <div className="module-header">
                                    <Key size={16} />
                                    <span>{module.charAt(0).toUpperCase() + module.slice(1).replace(/([A-Z])/g, ' $1')}</span>
                                </div>
                                <div className="permission-actions">
                                    {['view', 'create', 'edit', 'delete'].map(action => (
                                        <label key={action} className="permission-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={permissions[module][action]}
                                                onChange={() => handlePermissionChange(module, action)}
                                            />
                                            <span className="checkbox-label">{action.charAt(0).toUpperCase() + action.slice(1)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <form onSubmit={handleSubmit} className="role-form">
                <div className="form-group">
                    <label>Role Name *</label>
                    <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Manager"
                    />
                </div>

                <div className="form-group">
                    <label>Description *</label>
                    <textarea
                        required
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe the role and its responsibilities"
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

                <div className="permissions-section">
                    <h4><Key size={18} /> Permissions</h4>
                    <div className="permissions-grid-compact">
                        {Object.keys(permissions).map(module => (
                            <div key={module} className="permission-module-compact">
                                <div className="module-name">{module.charAt(0).toUpperCase() + module.slice(1).replace(/([A-Z])/g, ' $1')}</div>
                                <div className="permission-toggles">
                                    {['view', 'create', 'edit', 'delete'].map(action => (
                                        <label key={action} className="toggle-label">
                                            <input
                                                type="checkbox"
                                                checked={permissions[module][action]}
                                                onChange={() => handlePermissionChange(module, action)}
                                            />
                                            <span>{action.charAt(0).toUpperCase()}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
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
                    {modalType === 'add' && 'Create Role'}
                    {modalType === 'edit' && 'Update Role'}
                    {modalType === 'delete' && 'Yes, Delete'}
                    {modalType === 'permissions' && 'Save Permissions'}
                </button>
            </>
        );
    };

    return (
        <div className="role-management">
            {/* Header Actions Only */}
            <div className="page-header" style={{ justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <div className="header-actions">
                    {canCreate && (
                        <button className="btn btn-add" onClick={openAddModal}>
                            <Plus size={18} />
                            <span>Add New Security Role</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon total">
                        <Shield size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Total Roles</div>
                        <div className="stat-value">{stats.total}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon active">
                        <CheckCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Active Roles</div>
                        <div className="stat-value">{stats.active}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon inactive">
                        <XCircle size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Inactive Roles</div>
                        <div className="stat-value">{stats.inactive}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon users">
                        <Users size={24} />
                    </div>
                    <div className="stat-content">
                        <div className="stat-label">Users Assigned</div>
                        <div className="stat-value">{stats.usersAssigned}</div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="search-section">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search roles by name or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Roles Table */}
            <div className="roles-table-card">
                <div className="card-header">

                    <span className="result-count">{filteredRoles.length} roles</span>
                </div>

                <div className="table-container">
                    <table className="roles-table premium-table">
                        <thead>
                            <tr>
                                <th>Role ID</th>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Users</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="loading-cell">Loading roles...</td>
                                </tr>
                            ) : filteredRoles.length > 0 ? (
                                filteredRoles.map(role => (
                                    <tr key={role.id}>
                                        <td>
                                            <span className="role-id">#{role.id.toString().padStart(3, '0')}</span>
                                        </td>
                                        <td>
                                            <div className="role-name-cell">
                                                <div className="role-icon">
                                                    <Shield size={16} />
                                                </div>
                                                <span className="role-name">{role.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="role-description">{role.description}</span>
                                        </td>
                                        <td>
                                            <div className="users-count">
                                                <Users size={14} />
                                                <span>{role.usersCount || 0}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${role.status.toLowerCase()}`}>
                                                {role.status === 'Active' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                {role.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons-central">
                                                {canManagePerms && (
                                                    <button
                                                        type="button"
                                                        className="btn-icon-premium permissions"
                                                        onClick={() => openPermissionsModal(role)}
                                                        data-tooltip="Manage Access"
                                                    >
                                                        <Key size={14} />
                                                    </button>
                                                )}
                                                {canUpdate && (
                                                    <button
                                                        type="button"
                                                        className="btn-icon-premium edit"
                                                        onClick={() => openEditModal(role)}
                                                        data-tooltip="Edit Role"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>
                                                )}
                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        className="btn-icon-premium delete"
                                                        onClick={() => {
                                                            setSelectedRole(role);
                                                            setConfirmModal({
                                                                isOpen: true,
                                                                type: 'danger',
                                                                title: 'Delete Role',
                                                                message: `Are you sure you want to delete the "${role.name}" role? This action cannot be undone.`,
                                                                onConfirm: () => handleDeleteRole(role.id)
                                                            });
                                                        }}
                                                        data-tooltip="Purge Role"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="empty-cell">
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem' }}>
                                            <Search size={48} color="#94a3b8" style={{ opacity: 0.5 }} />
                                            <div style={{ textAlign: 'center' }}>
                                                <h3 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>
                                                    {searchTerm ? 'No results found' : 'No roles available'}
                                                </h3>
                                                <p style={{ color: '#64748b' }}>
                                                    {searchTerm
                                                        ? `No matches found for "${searchTerm}". Try checking for typos.`
                                                        : 'There are no roles to display at this time.'}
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

            {/* Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={
                    modalType === 'add' ? 'Add New Role' :
                        modalType === 'edit' ? 'Edit Role' :
                            modalType === 'delete' ? 'Delete Role' :
                                'Manage Permissions'
                }
                footer={renderModalFooter()}
                wide={modalType === 'permissions'}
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

export default RoleManagement;
