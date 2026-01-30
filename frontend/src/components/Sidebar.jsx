import React, { useState, useEffect } from 'react';
import {
    ChevronDown,
    ChevronRight,
    Plus,
    Building2,
    Plane,
    User,
    Trash2,
    LayoutDashboard,
    Settings,
    MapPin,
    Users,
    Luggage,
    Shield,
    Coffee,
    Ticket,
    CheckCircle,
    DoorOpen,
    Monitor,
    Wrench,
    AlertCircle,
    Info,
    Search,
    Bus,
    CarTaxiFront,
    Accessibility,
    Stethoscope,
    ShoppingBag,
    FileCheck,
    Navigation,
    Radio,
    Zap,
    LogOut,
    Star,
    Briefcase,
    Lock,
    Key,
    Activity,
    Calendar,
    Wind,
    UserCheck,
    Map,
    Truck,
    ShieldAlert,
    ArrowUpRight,
    Heart,
    CreditCard,
    Grid,
    Camera,
    AlertTriangle,
    BarChart3,
    FileText,
    X,
    Video
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';
import './Sidebar.css';
import { useSocket } from '../context/SocketContext';

import SidebarAds from './SidebarAds';

const Sidebar = ({ onNodeSelect, selectedNodeId, onClose, collapsed }) => {
    const { user, logout } = useAuth();
    const { subscribe } = useSocket();
    const [nodes, setNodes] = useState([]);
    const [expandedNodes, setExpandedNodes] = useState(new Set());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNodes();
    }, []);

    // Reactive Redirect & Expansion logic - runs once nodes AND user are available
    useEffect(() => {
        if (nodes.length > 0 && user) {
            applyInitialRoleState(nodes);
        }
    }, [nodes, user]);

    const fetchNodes = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/nodes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNodes(res.data);
        } catch (err) {
            console.error("Sidebar load error details:", {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data,
                url: err.config?.url
            });
            setError(`Failed to load navigation: ${err.response?.data?.message || err.message}`);
            setNodes([]);
        } finally {
            setLoading(false);
        }
    };

    const [error, setError] = useState(null);

    const applyInitialRoleState = (allNodes) => {
        // --- AUTO-REDIRECT & INITIAL EXPANSION ---
        const role = (user?.role || user?.type || '').toLowerCase();
        let targetNode = null;

        // Auto-expand all top-level nodes (parents are null or roots)
        const newExpanded = new Set();
        allNodes.forEach(n => {
            if (n.parent_id === null || ['Administration', 'Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring'].includes(n.node_type)) {
                newExpanded.add(n.id);
            }
        });

        if (role.includes('passenger')) {
            targetNode = allNodes.find(n => n.node_type === 'Passenger Services');
        } else if (role.includes('security')) {
            targetNode = allNodes.find(n => n.node_type === 'Safety & Security');
        } else if (role.includes('ground')) {
            targetNode = allNodes.find(n => n.node_type === 'Ground Operations');
        } else if (role.includes('crew') || role.includes('pilot')) {
            targetNode = allNodes.find(n => n.node_type === 'Operations');
        } else {
            targetNode = allNodes.find(n => n.parent_id === null);
        }

        if (targetNode) {
            newExpanded.add(targetNode.id);
            if (targetNode.parent_id) newExpanded.add(targetNode.parent_id);
            setExpandedNodes(newExpanded);
            if (!selectedNodeId && typeof onNodeSelect === 'function') {
                onNodeSelect(targetNode);
            }
        } else {
            setExpandedNodes(newExpanded);
        }
    };

    const toggleExpand = (id) => {
        setExpandedNodes(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const hierarchyRules = {
        'Airport': ['Administration', 'Operations', 'Passenger Services', 'Ground Operations', 'Safety & Security', 'Reports & Monitoring'],
        'Administration': ['Users', 'Roles', 'Permissions', 'Ads Management'],
        'Operations': ['Flights', 'Aircraft', 'Crew', 'Flight Routes', 'Airport Display'],
        'Flights': ['Flight Schedule', 'Flight Status'],
        'Crew': ['Pilots', 'Cabin Crew'],
        'Flight Routes': ['Origin', 'Destination', 'Stops'],
        'Ground Operations': ['Infrastructure', 'Ground Staff'],
        'Infrastructure': ['Terminals', 'Gates', 'Runways'],
        'Ground Staff': ['Security Personnel', 'Baggage Handling', 'Maintenance Personnel'],
        'Passenger Services': ['Passengers', 'Baggage'],
        'Passengers': ['Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment'],
        'Safety & Security': ['Security Staff', 'Surveillance', 'Emergency Response'],
        'Reports & Monitoring': ['Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports']
    };

    const buildTree = (parentId = null) => {
        const parentNode = nodes.find(n => n.id === parentId);
        const parentType = parentNode ? parentNode.node_type : null;

        let children = nodes.filter(node => node.parent_id === parentId);

        // Sort children based on hierarchyRules
        if (parentType && hierarchyRules[parentType]) {
            const order = hierarchyRules[parentType];
            children.sort((a, b) => {
                const idxA = order.indexOf(a.node_type);
                const idxB = order.indexOf(b.node_type);
                if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                if (idxA !== -1) return -1;
                if (idxB !== -1) return 1;
                return 0;
            });
        }

        // Map to process children first (Recursive)
        const processedChildren = children.map(node => ({
            ...node,
            children: buildTree(node.id)
        }));

        // Filter: Keep node if it's the root Airport, has direct View permission, OR has visible children
        return processedChildren.filter(node => {
            if (node.node_type === 'Airport') return true;

            const hasDirectPerm = hasPermission(user, node.node_type, 'View');
            const hasVisibleChildren = node.children && node.children.length > 0;

            return hasDirectPerm || hasVisibleChildren;
        });
    };

    const treeData = buildTree(null);

    const TreeNode = ({ node, level = 0 }) => {
        const isExpanded = expandedNodes.has(node.id);
        const hasChildren = node.children && node.children.length > 0;
        const isSelected = selectedNodeId === node.id;

        return (
            <div className={`tree-node-wrapper ${isExpanded ? 'active-parent' : ''}`} style={{ marginLeft: level === 0 ? 0 : '12px' }}>
                <div
                    className={`tree-node ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                        if (typeof onNodeSelect === 'function') {
                            onNodeSelect(node);
                        }
                        if (hasChildren) toggleExpand(node.id);
                    }}
                >
                    <div className="node-main">
                        <div className="icon-box">
                            {getNodeIcon(node.node_type)}
                        </div>
                        <span className="node-label" style={{ fontSize: '0.95rem' }}>{node.name}</span>
                    </div>
                    {hasChildren && (
                        <div className={`chevron-wrap ${isExpanded ? 'expanded' : ''}`}>
                            <ChevronRight size={14} />
                        </div>
                    )}
                </div>

                <div className={`node-children ${isExpanded ? 'expanded' : ''}`}>
                    {node.children.map(child => (
                        <TreeNode key={child.id} node={child} level={level + 1} />
                    ))}
                </div>
            </div>
        );
    };

    const getNodeIcon = (type) => {
        const iconMap = {
            'Airport': <Building2 size={18} />,
            'Dashboard': <LayoutDashboard size={18} />,
            'Administration': <Shield size={18} />,
            'Users': <Users size={18} />,
            'Roles': <Lock size={18} />,
            'Permissions': <Key size={18} />,
            'Operations': <Activity size={18} />,
            'Flights': <Plane size={18} />,
            'Flight Schedule': <Calendar size={18} />,
            'Flight Status': <Info size={18} />,
            'Aircraft': <Wind size={18} />,
            'Crew': <Users size={18} />,
            'Pilots': <User size={18} />,
            'Cabin Crew': <UserCheck size={18} />,
            'Flight Routes': <Navigation size={18} />,
            'Origin': <MapPin size={18} />,
            'Destination': <MapPin size={18} />,
            'Stops': <Map size={18} />,
            'Ground Operations': <Truck size={18} />,
            'Infrastructure': <Building2 size={18} />,
            'Terminals': <Building2 size={18} />,
            'Gates': <DoorOpen size={18} />,
            'Runways': <ArrowUpRight size={18} />,
            'Ground Staff': <Briefcase size={18} />,
            'Security Personnel': <ShieldAlert size={18} />,
            'Baggage Handling': <Luggage size={18} />,
            'Maintenance Personnel': <Wrench size={18} />,
            'Passenger Services': <Heart size={18} />,
            'Passengers': <Users size={18} />,
            'Booking': <Ticket size={18} />,
            'Tickets': <Ticket size={18} />,
            'Boarding Pass': <CreditCard size={18} />,
            'Seat Assignment': <Grid size={18} />,
            'Baggage': <Luggage size={18} />,
            'Safety & Security': <Shield size={18} />,
            'Security Staff': <ShieldAlert size={18} />,
            'Surveillance': <Camera size={18} />,
            'Emergency Response': <AlertTriangle size={18} />,
            'Reports & Monitoring': <BarChart3 size={18} />,
            'Flight Reports': <FileText size={18} />,
            'Passenger Reports': <FileText size={18} />,
            'Delay Reports': <FileText size={18} />,
            'Revenue Reports': <FileText size={18} />,
            'Digital Signage': <Monitor size={18} />,
            'Ads Management': <Video size={18} />,
            'Airport Display': <Monitor size={18} />,
            'Ad Video Signage': <Video size={18} />
        };

        return iconMap[type] || <ChevronRight size={12} />;
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo">
                    <div className="logo-icon-container">
                        <Plane size={24} />
                    </div>
                    <span>AeroLink</span>
                </div>
                <button
                    className="sidebar-close-btn"
                    onClick={onClose}
                    aria-label="Close Sidebar"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="sidebar-content">
                {error && (
                    <div className="sidebar-error-alert" style={{ padding: '0.75rem', margin: '0.75rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.8rem' }}>
                        {error}
                        <button
                            onClick={() => {
                                setError(null);
                                fetchNodes();
                                if (onClose) onClose();
                            }}
                            style={{ display: 'block', marginTop: '0.5rem', textDecoration: 'underline', cursor: 'pointer', background: 'none', border: 'none', color: 'inherit', font: 'inherit' }}
                        >
                            Retry
                        </button>
                    </div>
                )}
                <div className="tree-container">
                    {loading ? (
                        <div className="loading-placeholder">Processing...</div>
                    ) : (
                        treeData.map(node => <TreeNode key={node.id} node={node} />)
                    )}
                </div>

                {/* Digital Signage Dashboard - New Component Link */}
                <div style={{ padding: '0 0.75rem', marginTop: '1rem' }}>
                    <button
                        onClick={() => window.open('/digital-signage', '_blank')}
                        style={{
                            width: '100%',
                            padding: '0.875rem 1rem',
                            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                            border: '1px solid rgba(59, 130, 246, 0.3)',
                            borderRadius: '12px',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            transition: 'all 0.2s ease',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                        }}
                    >
                        <Monitor size={18} color="#3b82f6" />
                        <span>Digital Signage Dashboard</span>
                        <div style={{ marginLeft: 'auto', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', boxShadow: '0 0 8px #ef4444' }}></div>
                    </button>
                </div>

            </div>

            <div className="sidebar-footer">
                <div className="user-card">
                    <div className="avatar">
                        {user?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="user-meta">
                        <div className="user-fullname">{user?.username}</div>
                        <div className="user-tag">{user?.role}</div>
                    </div>
                </div>
                <button
                    className="btn-logout"
                    onClick={() => {
                        if (onClose) onClose();
                        logout();
                    }}
                    title="Sign Out"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </aside >
    );
};

export default Sidebar;
