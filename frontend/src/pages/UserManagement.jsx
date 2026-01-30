import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Users, UserPlus, RefreshCw, Search, Filter, Edit2, Trash2, Ban,
    Mail, Phone, Building2, Shield, Clock, Activity, CheckCircle,
    XCircle, Eye, Calendar, TrendingUp, UserCheck, AlertCircle, MoreHorizontal
} from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import { hasPermission } from '../utils/rbac';
import './UserManagement.css';

const UserEditForm = ({ modalType, initialData, availableRoles, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        name: '',
        email: '',
        phone: '',
        username: '',
        password: '',
        roles: ['Viewer'],
        department: '',
        status: 'Active'
    });

    // Rule 3: useEffect for initialization ONLY
    React.useEffect(() => {
        if (initialData) {
            setLocalData({
                name: initialData.name || '',
                email: initialData.email || '',
                phone: initialData.phone || '',
                username: initialData.username || '',
                roles: initialData.roles || [initialData.role].filter(Boolean) || ['Viewer'],
                department: initialData.department || '',
                status: initialData.status || 'Active',
                ...initialData,
                password: '' // Always clear password on edit mount
            });
        }
    }, [initialData?.id || 'new', modalType]);

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    const handleRoleToggle = (roleName) => {
        const currentRoles = localData.roles || [];
        const nextRoles = currentRoles.includes(roleName)
            ? currentRoles.filter(r => r !== roleName)
            : [...currentRoles, roleName];
        handleChange('roles', nextRoles);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(localData);
    };

    return (
        <form id="userForm" onSubmit={handleSubmit} className="user-form">
            <div className="form-grid">
                <div className="form-group">
                    <label>Full Name *</label>
                    <input
                        type="text"
                        required
                        value={localData.name || ''}
                        onChange={(e) => handleChange('name', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        placeholder="Enter full name"
                        autoFocus
                    />
                </div>

                <div className="form-group">
                    <label>Email *</label>
                    <input
                        type="email"
                        required
                        value={localData.email || ''}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        placeholder="user@aerolink.com"
                    />
                </div>

                <div className="form-group">
                    <label>Phone</label>
                    <input
                        type="tel"
                        value={localData.phone || ''}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        placeholder="+1-555-0000"
                    />
                </div>

                <div className="form-group">
                    <label>Username *</label>
                    <input
                        type="text"
                        required
                        value={localData.username || ''}
                        onChange={(e) => handleChange('username', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        placeholder="username"
                        disabled={modalType === 'edit'}
                    />
                </div>

                <div className="form-group">
                    <label>Password {modalType === 'add' && '*'}</label>
                    <input
                        type="password"
                        required={modalType === 'add'}
                        value={localData.password || ''}
                        onChange={(e) => handleChange('password', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                        placeholder={modalType === 'edit' ? 'Leave blank to keep current' : 'Enter password'}
                    />
                </div>

                <div className="form-group">
                    <label>Department *</label>
                    <select
                        required
                        value={localData.department || ''}
                        onChange={(e) => handleChange('department', e.target.value)}
                        onMouseDown={e => e.stopPropagation()}
                        onClick={e => e.stopPropagation()}
                    >
                        <option value="">Select Department</option>
                        <option value="IT">IT</option>
                        <option value="Operations">Operations</option>
                        <option value="Ground Operations">Ground Operations</option>
                        <option value="Passenger Services">Passenger Services</option>
                        <option value="Safety & Security">Safety & Security</option>
                        <option value="Administration">Administration</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Status *</label>
                    <select
                        required
                        value={localData.status || 'Active'}
                        onChange={(e) => handleChange('status', e.target.value)}
                    >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>
                </div>

                <div className="form-group full-width">
                    <label>Assigned Roles * (Select multiple)</label>
                    <div className="role-checkbox-grid">
                        {availableRoles.map(role => (
                            <label key={role.id} className="role-check-item">
                                <input
                                    type="checkbox"
                                    checked={(localData.roles || []).includes(role.name)}
                                    onChange={() => handleRoleToggle(role.name)}
                                />
                                <span>{role.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </form>
    );
};

const UserManagement = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Users', 'create');
    const canUpdate = hasPermission(user, 'Users', 'update');
    const canDelete = hasPermission(user, 'Users', 'delete');
    const { subscribe, emit, connected } = useSocket();
    const { info, error: notifyError } = useNotification();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDepartment, setFilterDepartment] = useState('all');
    const [loading, setLoading] = useState(true);

    // Modal states
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'delete', 'block'
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({});
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'warning', title: '', message: '', onConfirm: () => { } });

    const [availableRoles, setAvailableRoles] = useState([]);

    // Stats
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        newToday: 0
    });

    // Recent activity
    const [recentActivity, setRecentActivity] = useState([]);

    const fetchUsers = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_resources', { resourceType: 'users' });
    }, [emit, connected]);

    const fetchAvailableRoles = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_resources', { resourceType: 'roles' });
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchUsers();
            fetchAvailableRoles();
            // fetchRecentActivity(); // Keep recent activity as is or mock
        }
    }, [connected, fetchUsers, fetchAvailableRoles]);

    // WebSocket Real-time Listeners
    useEffect(() => {
        if (!!modalOpen) return; // PAUSE WHILE MODAL IS OPEN

        const cleanup_resources = subscribe('resource_data', ({ resourceType, data }) => {
            if (resourceType === 'users') {
                setUsers(data || []);
                calculateStats(data || []);
                setLoading(false);
            }
            if (resourceType === 'roles') {
                setAvailableRoles(data || []);
            }
        });

        const cleanup1 = subscribe('resource_created_users', fetchUsers);
        const cleanup2 = subscribe('resource_updated_users', fetchUsers);
        const cleanup3 = subscribe('resource_deleted_users', fetchUsers);
        const cleanup4 = subscribe('user_status_updated', fetchUsers);

        return () => {
            if (cleanup_resources) cleanup_resources();
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [subscribe, fetchUsers, modalOpen]);


    useEffect(() => {
        applyFilters();
    }, [users, searchTerm, filterRole, filterStatus, filterDepartment]);


    const fetchRecentActivity = async () => {
        // Mock recent activity data
        const mockActivity = [
            { id: 1, user: 'John Doe', action: 'Logged in', timestamp: '2 mins ago', type: 'login' },
            { id: 2, user: 'Sarah Miller', action: 'Updated profile', timestamp: '15 mins ago', type: 'update' },
            { id: 3, user: 'Emily Chen', action: 'Logged in', timestamp: '30 mins ago', type: 'login' },
            { id: 4, user: 'David Kim', action: 'Changed password', timestamp: '1 hour ago', type: 'security' },
            { id: 5, user: 'Mike Ross', action: 'Account deactivated', timestamp: '2 days ago', type: 'status' }
        ];
        setRecentActivity(mockActivity);
    };

    const calculateStats = (userData) => {
        const today = new Date().toISOString().split('T')[0];
        setStats({
            total: userData.length,
            active: userData.filter(u => u.status === 'Active').length,
            inactive: userData.filter(u => u.status === 'Inactive').length,
            newToday: userData.filter(u => u.created === today).length
        });
    };

    const applyFilters = () => {
        let filtered = [...users];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(user =>
                user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.username.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Role filter
        if (filterRole !== 'all') {
            filtered = filtered.filter(user => user.role === filterRole);
        }

        // Status filter
        if (filterStatus !== 'all') {
            filtered = filtered.filter(user => user.status === filterStatus);
        }

        // Department filter
        if (filterDepartment !== 'all') {
            filtered = filtered.filter(user => user.department === filterDepartment);
        }

        setFilteredUsers(filtered);
    };

    const openAddModal = () => {
        setModalType('add');
        setFormData({
            name: '',
            email: '',
            phone: '',
            username: '',
            password: '',
            roles: ['Viewer'],
            department: '',
            status: 'Active'
        });
        setModalOpen(true);
    };

    const openEditModal = (targetUser) => {
        setModalType('edit');
        setSelectedUser(targetUser);
        setFormData({
            ...targetUser,
            password: '',
            roles: targetUser.roles || [targetUser.role] || []
        });
        setModalOpen(true);
    };

    const openDeleteModal = (user) => {
        setModalType('delete');
        setSelectedUser(user);
        setModalOpen(true);
    };

    const openBlockModal = (user) => {
        setModalType('block');
        setSelectedUser(user);
        setModalOpen(true);
    };

    const handleDeleteUser = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/users/${id}`);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            fetchUsers();
        } catch (error) {
            console.error('Delete failed:', error);
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Operation Failed',
                message: 'Internal system error: Unable to purge user record. Please verify permissions and try again.'
            });
        }
    };

    const handleBlockUser = async (id, currentStatus) => {
        try {
            const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
            await axios.patch(`http://localhost:5000/api/users/${id}/status`, { status: newStatus });
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            fetchUsers();
        } catch (error) {
            console.error('Status update failed:', error);
            setConfirmModal({
                isOpen: true,
                type: 'danger',
                title: 'Security Alert',
                message: 'Account status synchronization failed. The security protocol could not be updated.'
            });
        }
    };

    const handleFormSave = async (finalData) => {
        const actionText = modalType === 'add' ? 'create' : 'update';

        setConfirmModal({
            isOpen: true,
            type: 'info',
            title: `Confirm ${modalType === 'add' ? 'Creation' : 'Update'}`,
            message: `Are you sure you want to ${actionText} this user?`,
            onConfirm: async () => {
                try {
                    setConfirmModal(prev => ({ ...prev, loading: true }));
                    if (modalType === 'add') {
                        await axios.post('http://localhost:5000/api/users', finalData);
                    } else if (modalType === 'edit') {
                        await axios.put(`http://localhost:5000/api/users/${selectedUser.id}`, finalData);
                    }
                    setConfirmModal(prev => ({ ...prev, isOpen: false, loading: false }));
                    setModalOpen(false);
                    fetchUsers();
                    info(`User ${modalType === 'add' ? 'created' : 'updated'} successfully`);
                } catch (error) {
                    console.error('Operation failed:', error);
                    setConfirmModal({
                        isOpen: true,
                        type: 'danger',
                        title: 'Submission Error',
                        message: 'Data synchronization failed. Please check for conflicting records or invalid input.'
                    });
                }
            }
        });
    };

    const renderModalContent = () => {
        if (modalType === 'delete') {
            return (
                <div className="confirmation-modal">
                    <div className="confirmation-icon delete">
                        <Trash2 size={48} />
                    </div>
                    <h3>Delete User?</h3>
                    <p>Are you sure you want to delete <strong>{selectedUser?.name}</strong>? This action cannot be undone.</p>
                    <div className="modal-footer-fixed">
                        <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button className="btn btn-danger" onClick={() => handleDeleteUser(selectedUser.id)}>Delete Account</button>
                    </div>
                </div>
            );
        }

        if (modalType === 'block') {
            return (
                <div className="confirmation-modal">
                    <div className="confirmation-icon block">
                        <Ban size={48} />
                    </div>
                    <h3>{selectedUser?.status === 'Active' ? 'Block User?' : 'Unblock User?'}</h3>
                    <p>
                        {selectedUser?.status === 'Active'
                            ? `Block ${selectedUser?.name}? They will not be able to access the system.`
                            : `Unblock ${selectedUser?.name}? They will regain access to the system.`
                        }
                    </p>
                    <div className="modal-footer-fixed">
                        <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button className="btn btn-warning" onClick={() => handleBlockUser(selectedUser.id, selectedUser.status)}>
                            {selectedUser?.status === 'Active' ? 'Confirm Block' : 'Confirm Unblock'}
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <UserEditForm
                modalType={modalType}
                initialData={formData}
                availableRoles={availableRoles}
                onSave={handleFormSave}
                onCancel={() => setModalOpen(false)}
            />
        );
    };

    const renderModalFooter = () => {
        return null; // All footers moved into sub-components
    };

    return (
        <div className="user-management">
            <header className="page-header-premium" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem', gap: '1rem' }}>
                    <button className="btn btn-outline" onClick={fetchUsers}>
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                    <div className="header-actions">
                        {canCreate && (
                            <button className="btn btn-primary" onClick={openAddModal}>
                                <UserPlus size={18} />
                                Add User
                            </button>
                        )}
                    </div>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon total">
                            <Users size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Total Users</div>
                            <div className="stat-value">{stats.total}</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon active">
                            <UserCheck size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Active Users</div>
                            <div className="stat-value">{stats.active}</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon inactive">
                            <XCircle size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Inactive Users</div>
                            <div className="stat-value">{stats.inactive}</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon new">
                            <TrendingUp size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">New Today</div>
                            <div className="stat-value">{stats.newToday}</div>
                        </div>
                    </div>
                </div>
            </header>

            {users.length > 0 && (
                <div className="content-grid">
                    {/* Filters and Search */}
                    <div className="filters-section">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="search-btn-inner" onClick={() => console.log('Searching...')}>
                                Search
                            </button>
                        </div>

                        <div className="filter-group">
                            <div className="filter-item">
                                <label>Role</label>
                                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                                    <option value="all">All Roles</option>
                                    <option value="User">User</option>
                                    <option value="Manager">Manager</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Super Admin">Super Admin</option>
                                </select>
                            </div>

                            <div className="filter-item">
                                <label>Status</label>
                                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                    <option value="all">All Status</option>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="filter-item">
                                <label>Department</label>
                                <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)}>
                                    <option value="all">All Departments</option>
                                    <option value="IT">IT</option>
                                    <option value="Operations">Operations</option>
                                    <option value="Ground Operations">Ground Operations</option>
                                    <option value="Passenger Services">Passenger Services</option>
                                    <option value="Safety & Security">Safety & Security</option>
                                    <option value="Administration">Administration</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="users-table-card">
                        <div className="card-header">

                            <span className="result-count">{filteredUsers.length} users</span>
                        </div>

                        <div className="table-container">
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Username</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th style={{ textAlign: 'center' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="loading-cell">Loading users...</td>
                                        </tr>
                                    ) : filteredUsers.length > 0 ? (
                                        filteredUsers.map(user => (
                                            <tr key={user.id}>
                                                <td>
                                                    <span className="user-id">#{user.id.toString().padStart(4, '0')}</span>
                                                </td>
                                                <td>
                                                    <div className="user-cell">
                                                        <div className="user-avatar">{(user.name || user.username || '?').charAt(0).toUpperCase()}</div>
                                                        <span className="user-name">{user.name || user.username}</span>
                                                    </div>
                                                </td>
                                                <td><code className="username-badge">@{user.username}</code></td>
                                                <td>
                                                    <div className="email-cell">
                                                        <Mail size={14} />
                                                        {user.email}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="phone-cell">
                                                        <Phone size={14} />
                                                        {user.phone}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="roles-stack">
                                                        {(user.roles && user.roles.length > 0 ? user.roles : [user.role]).map((r, i) => (
                                                            <span key={i} className={`role-badge ${r.toLowerCase().replace(/\s+/g, '-')}`}>
                                                                {r}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="dept-cell">
                                                        <Building2 size={14} />
                                                        {user.department}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${user.status.toLowerCase()}`}>
                                                        {user.status === 'Active' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                                        {user.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-buttons-central">
                                                        <button
                                                            type="button"
                                                            className="btn-icon-premium view"
                                                            onClick={() => openEditModal(user)}
                                                            data-tooltip="View Profile"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        {canUpdate && (
                                                            <button
                                                                type="button"
                                                                className="btn-icon-premium edit"
                                                                onClick={() => openEditModal(user)}
                                                                data-tooltip="Edit Member"
                                                            >
                                                                <Edit2 size={14} />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            className="btn-icon-premium more"
                                                            onClick={() => {
                                                                setSelectedUser(user);
                                                                const isBlocking = user.status === 'Active';
                                                                setConfirmModal({
                                                                    isOpen: true,
                                                                    type: 'warning',
                                                                    title: isBlocking ? 'Block Account' : 'Unblock Account',
                                                                    message: `Are you sure you want to ${isBlocking ? 'restrict' : 'restore'} access for ${user.name}? This affects their ability to log in.`,
                                                                    onConfirm: () => handleBlockUser(user.id, user.status)
                                                                });
                                                            }}
                                                            data-tooltip={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                                        >
                                                            <Ban size={14} />
                                                        </button>
                                                        {canDelete && (
                                                            <button
                                                                type="button"
                                                                className="btn-icon-premium delete"
                                                                onClick={() => {
                                                                    setSelectedUser(user);
                                                                    setConfirmModal({
                                                                        isOpen: true,
                                                                        type: 'danger',
                                                                        title: 'Confirm Deletion',
                                                                        message: `Are you sure you want to permanently delete ${user.name}? This action is irreversible and will remove all associated logs.`,
                                                                        onConfirm: () => handleDeleteUser(user.id)
                                                                    });
                                                                }}
                                                                data-tooltip="Delete User"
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
                                            <td colSpan="9" className="empty-cell">
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem' }}>
                                                    <Search size={48} color="#94a3b8" style={{ opacity: 0.5 }} />
                                                    <div style={{ textAlign: 'center' }}>
                                                        <h3 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>
                                                            {searchTerm ? 'No results found' : 'No users available'}
                                                        </h3>
                                                        <p style={{ color: '#64748b' }}>
                                                            {searchTerm
                                                                ? `No matches found for "${searchTerm}". Try checking for typos or different filters.`
                                                                : 'There are no users to display at this time.'}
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
                </div>
            )}

            {/* Modal */}
            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={
                    modalType === 'add' ? 'Add New User' :
                        modalType === 'edit' ? 'Edit User' :
                            modalType === 'delete' ? 'Delete User' :
                                'Block/Unblock User'
                }
                footer={modalOpen && modalType !== 'VIEW' && (
                    <>
                        <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                        <button type="submit" form="userForm" className="btn btn-primary">Save Changes</button>
                    </>
                )}
            >
                {modalOpen && renderModalContent()}
            </Modal>
            {/* Confirmation Modal */}
            <ConfirmationModal
                {...confirmModal}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            />
        </div>
    );
};

export default UserManagement;
