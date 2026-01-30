import React, { useState, useEffect } from 'react';
import {
    Shield, Lock, Search, Plus, Save, RotateCcw,
    CheckCircle, XCircle, Users, Layout, Key,
    Briefcase, Truck, Plane, CreditCard, Eye, ShieldAlert,
    UserCog, Loader, ChevronDown, Info
} from 'lucide-react';
import './ActionControlPanel.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';

// Define the hierarchy of modules for the UI matrix
const MODULE_STRUCTURE = [
    {
        name: "Administration",
        type: "group",
        children: [
            { name: "Users", type: "module" },
            { name: "Roles", type: "module" },
            { name: "Action Control", type: "module" }
        ]
    },
    {
        name: "Operations",
        type: "group",
        children: [
            { name: "Flights", type: "module" },
            { name: "Flight Schedule", type: "module" },
            { name: "Aircraft", type: "module" },
            { name: "Pilots", type: "module" },
            { name: "Cabin Crew", type: "module" },
            { name: "Flight Status", type: "module" },
            {
                name: "Flight Routes", type: "module", children: [
                    { name: "Origin", type: "submodule" },
                    { name: "Destination", type: "submodule" },
                    { name: "Stops (Layover)", type: "submodule" }
                ]
            }
        ]
    },
    {
        name: "Ground Operations",
        type: "group",
        children: [
            { name: "Ground Staff", type: "module" },
            { name: "Security Personnel", type: "module" },
            { name: "Baggage Handling Personnel", type: "module" },
            { name: "Maintenance Personnel", type: "module" },
            { name: "Terminal", type: "module" },
            { name: "Gates", type: "module" },
            { name: "Check-in Counters", type: "module" },
            { name: "Runway", type: "module" }
        ]
    },
    {
        name: "Passenger Services",
        type: "group",
        children: [
            { name: "Passengers", type: "module" },
            { name: "Booking", type: "module" },
            { name: "Tickets", type: "module" },
            { name: "Boarding Pass", type: "module" },
            { name: "Seat Assignment", type: "module" },
            {
                name: "Baggage", type: "module", children: [
                    { name: "Check-in Bag", type: "submodule" },
                    { name: "Lost & Found", type: "submodule" }
                ]
            },
            { name: "Lounge", type: "module" },
            { name: "Transport Services", type: "module" }
        ]
    },
    {
        name: "Safety & Security",
        type: "group",
        children: [
            { name: "Security Staff", type: "module" },
            { name: "Surveillance", type: "module" },
            { name: "Emergency Response", type: "module" }
        ]
    },
    {
        name: "Reports & Monitoring",
        type: "group",
        children: [
            { name: "Flight Reports", type: "module" },
            { name: "Passenger Reports", type: "module" },
            { name: "Delay Reports", type: "module" },
            { name: "Revenue Reports", type: "module" }
        ]
    }
];

const ActionControlPanel = () => {
    const { user } = useAuth();
    const canEditPerms = hasPermission(user, 'Action Control', 'edit');
    const canManageRoles = hasPermission(user, 'Roles', 'edit');
    const { subscribe } = useSocket();

    // Data State
    const [roles, setRoles] = useState([]);
    const [allPermissions, setAllPermissions] = useState([]);

    // UI State
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState(null); // 'saving', 'saved', 'error'
    const [autoSave, setAutoSave] = useState(true);

    // Logic State
    // rolePermissions: { [roleId]: Set(permissionId) }
    const [rolePermissions, setRolePermissions] = useState({});
    const [modifiedRoles, setModifiedRoles] = useState(new Set());

    // List of roles checked at the Group level: { [groupName]: [roleId1, roleId2] }
    const [groupRoleSelections, setGroupRoleSelections] = useState({});

    // List of roles assigned to a SPECIFIC sub-module: { [moduleName]: [roleId1, roleId2] }
    const [rowRoleSelections, setRowRoleSelections] = useState({});

    // Which role is currently being edited for a specific sub-module: { [moduleName]: roleId }
    const [rowActiveRoles, setRowActiveRoles] = useState({});

    // Map (Module + Action) -> PermissionID
    // Key format: `${moduleName}|${action}` -> permissionId
    const [permissionMap, setPermissionMap] = useState(new Map());

    useEffect(() => {
        fetchData();
    }, []);

    // WebSocket Listeners
    useEffect(() => {
        const cleanup1 = subscribe('resource_created_roles', fetchData);
        const cleanup2 = subscribe('resource_updated_roles', fetchData);
        const cleanup3 = subscribe('permissions_updated', fetchData);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
        };
    }, [subscribe]);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [rolesRes, permsRes] = await Promise.all([
                axios.get('http://localhost:5000/api/roles'),
                axios.get('http://localhost:5000/api/permissions')
            ]);

            const rolesData = (rolesRes.data || []).map(r => ({ ...r, name: r.name }));
            const permsData = permsRes.data || [];
            // Ensure 'Viewer' is available for the task
            if (!rolesData.find(r => r.name === 'Viewer')) {
                rolesData.push({ id: 999, name: 'Viewer', description: 'Read-only access to specific modules' });
            }

            setRoles(rolesData);
            setAllPermissions(permsData);

            const newPermMap = new Map();
            permsData.forEach(p => {
                const nameLower = p.name.toLowerCase();
                let action = '';
                if (nameLower.startsWith('view')) action = 'view';
                else if (nameLower.startsWith('create') || nameLower.startsWith('add')) action = 'create';
                else if (nameLower.startsWith('edit') || nameLower.startsWith('update') || nameLower.startsWith('manage')) action = 'edit';
                else if (nameLower.startsWith('delete') || nameLower.startsWith('remove')) action = 'delete';

                if (action && p.module) {
                    newPermMap.set(`${p.module}|${action}`, p.id);
                }
            });
            setPermissionMap(newPermMap);

            const rolePermsInit = {};
            await Promise.all(rolesData.map(async (role) => {
                try {
                    const res = await axios.get(`http://localhost:5000/api/roles/${role.id}/permissions`);
                    const assignedIds = res.data
                        .filter(p => p.allowed)
                        .map(p => p.id);
                    rolePermsInit[role.id] = new Set(assignedIds);
                } catch (err) {
                    console.error(`Failed to fetch perms for role ${role.name}`, err);
                    rolePermsInit[role.id] = new Set();
                }
            }));

            setRolePermissions(rolePermsInit);

            // Initialize selections
            if (rolesData.length > 0) {
                const initialGroupSels = {};
                const initialRowSels = {};
                const initialActiveRoles = {};
                const allModules = flattenModules(MODULE_STRUCTURE);
                const defaultRole = rolesData.find(r => r.name === 'Admin') || rolesData[0];
                const adminRoleIds = rolesData.filter(r => r.name.includes('Admin')).map(r => r.id);

                MODULE_STRUCTURE.forEach(group => {
                    initialGroupSels[group.name] = adminRoleIds.length > 0 ? adminRoleIds : [rolesData[0].id];
                });

                allModules.forEach(m => {
                    // Pre-select group roles in each row as well
                    const groupName = findGroupName(m.name);
                    const groupRoles = initialGroupSels[groupName] || [];
                    initialRowSels[m.name] = [...groupRoles];
                    initialActiveRoles[m.name] = groupRoles[0] || defaultRole.id;
                });

                setGroupRoleSelections(initialGroupSels);
                setRowRoleSelections(initialRowSels);
                setRowActiveRoles(initialActiveRoles);
            }

        } catch (error) {
            console.error("Error loading data:", error);
            alert("Failed to load roles and permissions.");
        } finally {
            setIsLoading(false);
        }
    };

    const findGroupName = (moduleName) => {
        for (const group of MODULE_STRUCTURE) {
            if (group.name === moduleName) return group.name;
            if (group.children?.some(c => c.name === moduleName || c.children?.some(sc => sc.name === moduleName))) return group.name;
        }
        return null;
    };

    const getComputedPermission = (moduleName, action) => {
        const permId = permissionMap.get(`${moduleName}|${action}`);
        if (!permId) return false;

        const activeRoleId = rowActiveRoles[moduleName];
        if (!activeRoleId) return false;

        // Check if role is even assigned to this row
        const assignedRoleIds = rowRoleSelections[moduleName] || [];
        if (!assignedRoleIds.includes(activeRoleId)) return false;

        const perms = rolePermissions[activeRoleId];
        return perms && perms.has(permId);
    };

    const togglePermission = async (moduleName, action) => {
        const permId = permissionMap.get(`${moduleName}|${action}`);
        if (!permId) return;

        const activeRoleId = rowActiveRoles[moduleName];
        if (!activeRoleId) return;

        const currentVal = getComputedPermission(moduleName, action);
        const newVal = !currentVal;

        // Optimistic UI Update
        const nextRolePerms = { ...rolePermissions };
        const currentSet = new Set(nextRolePerms[activeRoleId] || []);

        if (newVal) currentSet.add(permId);
        else currentSet.delete(permId);

        nextRolePerms[activeRoleId] = currentSet;
        setRolePermissions(nextRolePerms);

        // Immediate Save to Backend
        if (autoSave) {
            await instantSave(activeRoleId, currentSet);
        }
    };

    const instantSave = async (roleId, permissionsSet) => {
        setSaveStatus('saving');
        try {
            const permsArray = Array.from(permissionsSet);
            await axios.put(`http://localhost:5000/api/roles/${roleId}/permissions`, {
                permissionIds: permsArray
            });
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus(null), 2000);
        } catch (error) {
            console.error("Instant save failed:", error);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus(null), 5000);
            // Optionally revert UI here, but usually a retry is better
        }
    };

    const handleGroupRoleToggle = (groupName, roleId) => {
        setGroupRoleSelections(prev => {
            const current = (prev[groupName] || []);
            const isRemoving = current.includes(roleId);
            const next = isRemoving ? current.filter(id => id !== roleId) : [...current, roleId];

            // Cascade to all sub-modules in this group
            const group = MODULE_STRUCTURE.find(g => g.name === groupName);
            const childModules = [];
            group?.children?.forEach(c => {
                childModules.push(c.name);
                c.children?.forEach(sc => childModules.push(sc.name));
            });

            setRowRoleSelections(prevRows => {
                const nextRows = { ...prevRows };
                childModules.forEach(modName => {
                    let modRoles = prevRows[modName] || [];
                    if (isRemoving) {
                        modRoles = modRoles.filter(id => id !== roleId);
                    } else if (!modRoles.includes(roleId)) {
                        modRoles = [...modRoles, roleId];
                    }
                    nextRows[modName] = modRoles;
                });
                return nextRows;
            });

            // If removing, also clear perms for that role in these modules
            if (isRemoving) {
                const nextPerms = { ...rolePermissions };
                const roleSet = new Set(nextPerms[roleId]);
                childModules.forEach(modName => {
                    ['view', 'create', 'edit', 'delete'].forEach(action => {
                        const pId = permissionMap.get(`${modName}|${action}`);
                        if (pId) roleSet.delete(pId);
                    });
                });
                nextPerms[roleId] = roleSet;
                setRolePermissions(nextPerms);
                if (autoSave) instantSave(roleId, roleSet);
            }

            // Ensure we have an active role for the group tab
            if (next.length > 0 && !rowActiveRoles[groupName]) {
                setRowActiveRoles(prev => ({ ...prev, [groupName]: next[0] }));
            }

            return { ...prev, [groupName]: next };
        });
    };

    const handleRowRoleToggle = (moduleName, roleId) => {
        setRowRoleSelections(prev => {
            const current = prev[moduleName] || [];
            const next = current.includes(roleId) ? current.filter(id => id !== roleId) : [...current, roleId];

            // If the current active role is removed, switch to another one
            if (current.includes(roleId) && rowActiveRoles[moduleName] === roleId) {
                const fallback = next[0] || null;
                setRowActiveRoles(prevActive => ({ ...prevActive, [moduleName]: fallback }));
            } else if (!current.includes(roleId) && !rowActiveRoles[moduleName]) {
                setRowActiveRoles(prevActive => ({ ...prevActive, [moduleName]: roleId }));
            }

            return { ...prev, [moduleName]: next };
        });
    };

    const handleRowActiveRoleChange = (moduleName, roleId) => {
        setRowActiveRoles(prev => ({ ...prev, [moduleName]: roleId }));
    };

    const handleReset = () => {
        if (confirm("Reset UI state and fetch latest permissions from database?")) {
            fetchData();
        }
    };

    return (
        <div className="action-control-panel">
            <header className="acp-header">
                <div>
                    <div className="breadcrumb">International Hub</div>
                    <h2>Action Control Center</h2>
                    <p>Hierarchical Role-Based Access Control</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {saveStatus === 'saving' && <div className="status-indicator saving"><Loader size={16} className="spin" /> Syncing...</div>}
                    {saveStatus === 'saved' && <div className="status-indicator saved"><CheckCircle size={16} /> All changes saved</div>}
                    {saveStatus === 'error' && <div className="status-indicator error"><XCircle size={16} /> Sync failed</div>}

                    <button className="btn btn-outline" onClick={handleReset}>
                        <RotateCcw size={18} /> Refresh from DB
                    </button>
                    <div className="autosave-toggle">
                        <label className="toggle-switch mini">
                            <input type="checkbox" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} />
                            <span className="slider"></span>
                        </label>
                        <span>Real-time Sync</span>
                    </div>
                </div>
            </header>

            <div className="acp-toolbar">
                <div className="acp-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search modules..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

            </div>

            <div className="permissions-matrix">
                <div className="matrix-header">
                    <div className="col-name">Module Name</div>
                    <div className="col-roles">Assigned Roles</div>
                    <div className="col-active">Manage Permission For</div>
                    <div className="col-actions">
                        <div className="action-label" title="View Permission - Controls visibility">View</div>
                        <div className="action-label" title="Create Permission - Controls 'Add' buttons">Create</div>
                        <div className="action-label" title="Edit Permission - Controls 'Update' buttons">Edit</div>
                        <div className="action-label" title="Delete Permission - Controls 'Remove' buttons">Delete</div>
                    </div>
                </div>

                <div className="matrix-body">
                    {MODULE_STRUCTURE.map((group, groupIdx) => {
                        const isGroupVisible = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            group.children?.some(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
                        if (!isGroupVisible) return null;

                        const selectedIdsInGroup = groupRoleSelections[group.name] || [];
                        const groupActiveRoleIds = selectedIdsInGroup;
                        const groupActiveRoles = roles.filter(r => groupActiveRoleIds.includes(r.id));

                        return (
                            <div key={groupIdx} className="module-group">
                                <div className="group-row">
                                    <div className="module-name" title="Main Operations Hub">
                                        <Layout size={20} className="group-icon" />
                                        <span>{group.name}</span>
                                    </div>
                                    <div className="role-col">
                                        <MultiRoleSelector
                                            selectedIds={selectedIdsInGroup}
                                            allRoles={roles}
                                            onChange={(roleId) => canManageRoles && handleGroupRoleToggle(group.name, roleId)}
                                            disabled={!canManageRoles}
                                        />
                                    </div>
                                    <div className="active-role-picker-cell">
                                        {groupActiveRoles.length > 0 && (
                                            <div className="active-role-tabs">
                                                {groupActiveRoles.map(role => (
                                                    <button
                                                        key={role.id}
                                                        className={`active-role-tab ${rowActiveRoles[group.name] === role.id ? 'active' : ''}`}
                                                        onClick={() => handleRowActiveRoleChange(group.name, role.id)}
                                                    >
                                                        {role.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="actions-cell">
                                        {['view', 'create', 'edit', 'delete'].map(action => {
                                            const isActionMapped = !!permissionMap.get(`${group.name}|${action}`);
                                            const isDisabled = !canEditPerms || !rowActiveRoles[group.name] || !isActionMapped;
                                            return (
                                                <div key={action} className="toggle-wrapper">
                                                    <label className={`toggle-switch mini ${isDisabled ? 'disabled' : ''}`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={getComputedPermission(group.name, action)}
                                                            onChange={() => !isDisabled && togglePermission(group.name, action)}
                                                            disabled={isDisabled}
                                                        />
                                                        <span className="slider"></span>
                                                    </label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="sub-modules-container">
                                    {group.children?.map((sub, subIdx) => {
                                        const matchesSearch = sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            sub.children?.some(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
                                        if (!matchesSearch) return null;

                                        const groupWhitelistedRoles = roles.filter(r => (groupRoleSelections[group.name] || []).includes(r.id));
                                        const rowSelectedRoleIds = rowRoleSelections[sub.name] || [];
                                        const rowSelectedRoles = roles.filter(r => rowSelectedRoleIds.includes(r.id));

                                        return (
                                            <React.Fragment key={subIdx}>
                                                <div className="module-row">
                                                    <div className="module-name">{sub.name}</div>
                                                    <div className="role-col">
                                                        <MultiRoleSelector
                                                            selectedIds={rowSelectedRoleIds}
                                                            allRoles={groupWhitelistedRoles} // Filtered by Main Module
                                                            onChange={(roleId) => canManageRoles && handleRowRoleToggle(sub.name, roleId)}
                                                            placeholder="Assigned Roles"
                                                            disabled={!canManageRoles}
                                                        />
                                                    </div>
                                                    <div className="active-role-picker-cell">
                                                        {rowSelectedRoles.length > 0 && (
                                                            <div className="active-role-tabs">
                                                                {rowSelectedRoles.map(role => (
                                                                    <button
                                                                        key={role.id}
                                                                        className={`active-role-tab ${rowActiveRoles[sub.name] === role.id ? 'active' : ''}`}
                                                                        onClick={() => handleRowActiveRoleChange(sub.name, role.id)}
                                                                        title={`Edit permissions for ${role.name}`}
                                                                    >
                                                                        {role.name}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="actions-cell">
                                                        {['view', 'create', 'edit', 'delete'].map(action => {
                                                            const isActionMapped = !!permissionMap.get(`${sub.name}|${action}`);
                                                            const isDisabled = !canEditPerms || !rowActiveRoles[sub.name] || !isActionMapped;
                                                            return (
                                                                <div key={action} className="toggle-wrapper">
                                                                    <label className={`toggle-switch ${isDisabled ? 'disabled' : ''}`}>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={getComputedPermission(sub.name, action)}
                                                                            onChange={() => !isDisabled && togglePermission(sub.name, action)}
                                                                            disabled={isDisabled}
                                                                        />
                                                                        <span className="slider"></span>
                                                                    </label>
                                                                </div>
                                                            );
                                                        }
                                                        )}
                                                    </div>
                                                </div>

                                                {sub.children?.map((ssub, ssubIdx) => {
                                                    const sRowSelectedIds = rowRoleSelections[ssub.name] || [];
                                                    const sRowSelectedRoles = roles.filter(r => sRowSelectedIds.includes(r.id));

                                                    return (
                                                        <div key={ssubIdx} className="module-row module-level-2">
                                                            <div className="module-name">{ssub.name}</div>
                                                            <div className="role-col">
                                                                <MultiRoleSelector
                                                                    selectedIds={sRowSelectedIds}
                                                                    allRoles={groupWhitelistedRoles}
                                                                    onChange={(roleId) => canManageRoles && handleRowRoleToggle(ssub.name, roleId)}
                                                                    placeholder="Assigned Roles"
                                                                    disabled={!canManageRoles}
                                                                />
                                                            </div>
                                                            <div className="active-role-picker-cell">
                                                                {sRowSelectedRoles.length > 0 && (
                                                                    <div className="active-role-tabs">
                                                                        {sRowSelectedRoles.map(role => (
                                                                            <button
                                                                                key={role.id}
                                                                                className={`active-role-tab ${rowActiveRoles[ssub.name] === role.id ? 'active' : ''}`}
                                                                                onClick={() => handleRowActiveRoleChange(ssub.name, role.id)}
                                                                            >
                                                                                {role.name}
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="actions-cell">
                                                                {['view', 'create', 'edit', 'delete'].map(action => {
                                                                    const isActionMapped = !!permissionMap.get(`${ssub.name}|${action}`);
                                                                    const isDisabled = !canEditPerms || !rowActiveRoles[ssub.name] || !isActionMapped;
                                                                    return (
                                                                        <div key={action} className="toggle-wrapper">
                                                                            <label className={`toggle-switch ${isDisabled ? 'disabled' : ''}`}>
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={getComputedPermission(ssub.name, action)}
                                                                                    onChange={() => !isDisabled && togglePermission(ssub.name, action)}
                                                                                    disabled={isDisabled}
                                                                                />
                                                                                <span className="slider"></span>
                                                                            </label>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const MultiRoleSelector = ({ selectedIds, allRoles, onChange, placeholder = "Select Roles", disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = React.useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (isOpen && dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const selectedCount = selectedIds?.length || 0;
    const selectedRoles = allRoles.filter(r => selectedIds.includes(r.id));
    const displayLabel = selectedCount === 0 ? placeholder :
        selectedCount === 1 ? selectedRoles[0].name :
            `${selectedCount} Assigned`;

    return (
        <div ref={dropdownRef} className="role-selector-container">
            <button
                className={`role-selector-btn ${isOpen ? 'active' : ''} ${disabled || allRoles.length === 0 ? 'disabled' : ''}`}
                onClick={() => !disabled && allRoles.length > 0 && setIsOpen(!isOpen)}
                type="button"
                disabled={disabled || allRoles.length === 0}
            >
                <Shield size={14} style={{ marginRight: 8 }} />
                <span className="role-label">{displayLabel}</span>
                <ChevronDown size={14} style={{ marginLeft: 8, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {isOpen && (
                <div className="role-dropdown-menu multi">
                    {allRoles.map(role => (
                        <div
                            key={role.id}
                            className={`role-dropdown-item multi ${selectedIds.includes(role.id) ? 'selected' : ''}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onChange(role.id);
                            }}
                        >
                            <div className={`checkbox ${selectedIds.includes(role.id) ? 'checked' : ''}`}>
                                {selectedIds.includes(role.id) && <CheckCircle size={12} color="white" />}
                            </div>
                            <span>{role.name}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// Add a function to convert array to flat structure if needed (moved from inside for visibility)
const flattenModules = (modules) => {
    let flat = [];
    modules.forEach(m => {
        flat.push({ ...m, level: 0 });
        if (m.children) {
            m.children.forEach(c => {
                flat.push({ ...c, level: 1 });
                if (c.children) {
                    c.children.forEach(sc => {
                        flat.push({ ...sc, level: 2 });
                    });
                }
            });
        }
    });
    return flat;
};

export default ActionControlPanel;
