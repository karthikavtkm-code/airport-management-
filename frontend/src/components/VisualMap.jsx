import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users, Shield, Lock, Plane, Calendar, User,
    MapPin, Briefcase, Anchor, Ticket, CheckSquare,
    AlertCircle, FileText, Activity, CreditCard,
    Luggage, Coffee, Eye, Siren,
    LayoutGrid, Settings
} from 'lucide-react';

const VisualMap = ({ onNavigate }) => {
    const containerRef = useRef(null);
    const [hoveredNode, setHoveredNode] = useState(null);

    // Node Definitions with Percentage Coordinates (0-100)
    const nodes = [
        // Administration (Purple)
        { id: 'admin_users', label: 'Users', icon: <Users size={20} />, x: 8, y: 15, group: 'admin', route: '/users' },
        { id: 'admin_roles', label: 'Roles', icon: <Shield size={20} />, x: 8, y: 35, group: 'admin', route: '/roles' },
        { id: 'admin_perms', label: 'Permissions', icon: <Lock size={20} />, x: 8, y: 55, group: 'admin', route: '/permissions' },

        // Operations (Blue) - Central Hub
        { id: 'ops_flight', label: 'Flight Core', icon: <Plane size={24} />, x: 50, y: 50, group: 'ops', route: '/flights', main: true },
        { id: 'ops_schedule', label: 'Schedule', icon: <Calendar size={18} />, x: 50, y: 15, group: 'ops', route: '/schedule' },
        { id: 'ops_aircraft', label: 'Aircraft', icon: <Plane size={18} />, x: 30, y: 30, group: 'ops', route: '/aircraft' },
        { id: 'ops_pilots', label: 'Pilots', icon: <User size={18} />, x: 20, y: 50, group: 'ops', route: '/pilots' },
        { id: 'ops_crew', label: 'Cabin Crew', icon: <Users size={18} />, x: 30, y: 70, group: 'ops', route: '/crew' },
        { id: 'ops_status', label: 'Live Status', icon: <Activity size={18} />, x: 70, y: 30, group: 'ops', route: '/status' },

        // Routes
        { id: 'ops_route', label: 'Routes', icon: <MapPin size={18} />, x: 75, y: 55, group: 'ops', route: '/routes' },
        { id: 'ops_loc', label: 'Locations', icon: <Anchor size={16} />, x: 88, y: 55, group: 'ops', route: '/locations' },

        // Ground Ops (Slate)
        { id: 'grd_terminal', label: 'Terminal', icon: <LayoutGrid size={18} />, x: 50, y: 78, group: 'ground', route: '/terminal' },
        { id: 'grd_gates', label: 'Gates', icon: <CheckSquare size={16} />, x: 65, y: 88, group: 'ground', route: '/gates' },
        { id: 'grd_counters', label: 'Counters', icon: <User size={16} />, x: 35, y: 88, group: 'ground', route: '/counters' },
        { id: 'grd_runway', label: 'Runway', icon: <Activity size={16} />, x: 85, y: 40, group: 'ground', route: '/runway' },

        // Passenger Services (Orange)
        { id: 'pax_passenger', label: 'Passenger', icon: <User size={20} />, x: 15, y: 78, group: 'pax', route: '/passengers' },
        { id: 'pax_booking', label: 'Booking', icon: <CreditCard size={18} />, x: 20, y: 35, group: 'pax', route: '/bookings' },
        { id: 'pax_ticket', label: 'Ticket', icon: <Ticket size={18} />, x: 10, y: 45, group: 'pax', route: '/tickets' },
        { id: 'pax_baggage', label: 'Baggage', icon: <Luggage size={18} />, x: 5, y: 78, group: 'pax', route: '/baggage' },
        { id: 'pax_lounge', label: 'Lounge', icon: <Coffee size={18} />, x: 10, y: 88, group: 'pax', route: '/lounge' },

        // Safety (Red)
        { id: 'sec_security', label: 'Security', icon: <Shield size={18} />, x: 80, y: 78, group: 'security', route: '/security' },
        { id: 'sec_camera', label: 'Surveillance', icon: <Eye size={16} />, x: 92, y: 75, group: 'security', route: '/camera' },
        { id: 'sec_emergency', label: 'Emergency', icon: <Siren size={16} />, x: 92, y: 88, group: 'security', route: '/emergency' },

        // Reports (Green) - Floating or Linked
        { id: 'rep_reports', label: 'Analytics', icon: <FileText size={20} />, x: 90, y: 15, group: 'reports', route: '/reports' },
    ];

    // Define Connections
    const links = [
        // Admin Chain
        { from: 'admin_users', to: 'admin_roles' },
        { from: 'admin_roles', to: 'admin_perms' },
        { from: 'admin_perms', to: 'ops_flight', dashed: true, label: 'Access' },

        // Ops Star
        { from: 'ops_flight', to: 'ops_schedule' },
        { from: 'ops_flight', to: 'ops_aircraft' },
        { from: 'ops_flight', to: 'ops_pilots' },
        { from: 'ops_flight', to: 'ops_crew' },
        { from: 'ops_flight', to: 'ops_status' },
        { from: 'ops_flight', to: 'ops_route' },

        // Route Chain
        { from: 'ops_route', to: 'ops_loc' },

        // Ground Integ
        { from: 'ops_flight', to: 'grd_terminal' },
        { from: 'ops_flight', to: 'grd_runway' },
        { from: 'grd_terminal', to: 'grd_gates' },
        { from: 'grd_terminal', to: 'grd_counters' },
        { from: 'grd_gates', to: 'ops_flight', dashed: true },

        // Pax Flow
        { from: 'pax_passenger', to: 'pax_booking' },
        { from: 'pax_booking', to: 'pax_ticket' },
        { from: 'pax_ticket', to: 'ops_flight', label: 'Boarding' },
        { from: 'pax_passenger', to: 'pax_baggage' },
        { from: 'pax_passenger', to: 'pax_lounge' },
        { from: 'pax_booking', to: 'grd_counters' },

        // Security
        { from: 'sec_security', to: 'grd_terminal' },
        { from: 'sec_security', to: 'grd_runway' },
        { from: 'sec_security', to: 'sec_camera' },
        { from: 'sec_security', to: 'sec_emergency' },

        // Reports
        { from: 'rep_reports', to: 'ops_flight', dashed: true },
        { from: 'rep_reports', to: 'pax_booking', dashed: true },
    ];

    const getGroupColor = (group) => {
        switch (group) {
            case 'admin': return 'var(--primary)'; // Purple/Blue
            case 'ops': return '#3b82f6'; // Blue
            case 'ground': return '#64748b'; // Slate
            case 'pax': return '#f97316'; // Orange
            case 'security': return '#ef4444'; // Red
            case 'reports': return '#10b981'; // Green
            default: return '#ccc';
        }
    };

    const handleNodeClick = (node) => {
        if (onNavigate) onNavigate(node);
    };

    return (
        <div className="visual-map-container" style={{
            position: 'relative',
            width: '100%',
            height: '800px',
            background: '#f8fafc',
            borderRadius: '24px',
            overflow: 'hidden',
            border: '1px solid var(--border-light)',
            boxShadow: 'inset 0 0 100px rgba(0,0,0,0.02)'
        }} ref={containerRef}>

            {/* Legend / Title */}
            <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10 }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>System Architecture Map</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interactive module relationship visualizer</p>

                <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
                    {['admin', 'ops', 'ground', 'pax', 'security', 'reports'].map(g => (
                        <div key={g} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: getGroupColor(g) }}></div>
                            <span style={{ textTransform: 'capitalize' }}>{g}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* SVG Layer for Connections */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
                <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#cbd5e1" />
                    </marker>
                </defs>
                {links.map((link, i) => {
                    const startNode = nodes.find(n => n.id === link.from);
                    const endNode = nodes.find(n => n.id === link.to);
                    if (!startNode || !endNode) return null;

                    const active = hoveredNode === startNode.id || hoveredNode === endNode.id;
                    const strokeColor = active ? getGroupColor(startNode.group) : '#cbd5e1';

                    return (
                        <g key={i}>
                            <line
                                x1={`${startNode.x}%`} y1={`${startNode.y}%`}
                                x2={`${endNode.x}%`} y2={`${endNode.y}%`}
                                stroke={strokeColor}
                                strokeWidth={active ? 3 : 1.5}
                                strokeDasharray={link.dashed ? "5,5" : "0"}
                                markerEnd="url(#arrowhead)"
                                style={{ transition: 'all 0.3s ease' }}
                            />
                            {link.label && (
                                <text
                                    x={`${(startNode.x + endNode.x) / 2}%`}
                                    y={`${(startNode.y + endNode.y) / 2}%`}
                                    fill={active ? strokeColor : '#94a3b8'}
                                    fontSize="10"
                                    textAnchor="middle"
                                    dy="-5"
                                    style={{ background: 'white' }}
                                >
                                    {link.label}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>

            {/* Nodes Layer */}
            {nodes.map(node => (
                <motion.div
                    key={node.id}
                    layout
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.1, zIndex: 10 }}
                    style={{
                        position: 'absolute',
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: 1,
                        cursor: 'pointer'
                    }}
                    onClick={() => handleNodeClick(node)}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                >
                    <div style={{
                        background: 'white',
                        padding: node.main ? '1rem 1.5rem' : '0.6rem 1rem',
                        borderRadius: '16px',
                        boxShadow: hoveredNode === node.id ? `0 8px 20px -4px ${getGroupColor(node.group)}40` : '0 4px 6px -1px rgba(0,0,0,0.1)',
                        border: `2px solid ${hoveredNode === node.id ? getGroupColor(node.group) : 'white'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px',
                        minWidth: node.main ? '130px' : '90px',
                        transition: 'all 0.3s ease'
                    }}>
                        <div style={{
                            color: getGroupColor(node.group),
                            background: `${getGroupColor(node.group)}15`,
                            padding: '8px',
                            borderRadius: '50%'
                        }}>
                            {node.icon}
                        </div>
                        <span style={{
                            fontSize: node.main ? '0.9rem' : '0.75rem',
                            fontWeight: 700,
                            color: 'var(--text-main)',
                            whiteSpace: 'nowrap'
                        }}>
                            {node.label}
                        </span>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default VisualMap;
