import React from 'react';
import {
    Briefcase, Building2, Plane as PlaneIcon, Users,
    TrendingUp, Activity, CheckCircle, Globe, HardHat,
    Monitor, Shield, Zap, Search, ArrowRight, MapPin,
    AlertTriangle, Server, Box
} from 'lucide-react';
import { motion } from 'framer-motion';
import './SectionPages.css';

const GroundOperationsPage = ({ onNavigate }) => {
    const stats = [
        { label: 'Aviation Staff', value: '156', icon: <Users size={20} />, trend: '+12%', color: 'blue' },
        { label: 'Terminal Hubs', value: '04', icon: <Building2 size={20} />, trend: 'Steady', color: 'emerald' },
        { label: 'Active Gates', value: '28', icon: <Box size={20} />, trend: '+3', color: 'indigo' },
        { label: 'Ops Efficiency', value: '96%', icon: <Activity size={20} />, trend: '+4%', color: 'amber' }
    ];

    const modules = [
        {
            title: 'Ground Staff',
            description: 'Strategic deployment and coordination of airside personnel and guest services.',
            icon: <Users size={28} />,
            color: 'blue',
            details: '142 / 156 On Duty',
            action: () => onNavigate('Ground Staff')
        },
        {
            title: 'Terminal Control',
            description: 'Monitor facility integrity, crowd flow, and high-capacity infrastructure.',
            icon: <Building2 size={28} />,
            color: 'emerald',
            details: 'All Zones Operational',
            action: () => onNavigate('Terminals')
        },
        {
            title: 'Runway Command',
            description: 'Airside vector management, tactical slot sequencing and crisis response.',
            icon: <PlaneIcon size={28} />,
            color: 'indigo',
            details: '3 Active Sectors',
            action: () => onNavigate('Runway')
        },
        {
            title: 'Logistics Desk',
            description: 'Baggage sorting, cargo loading, and intermodal connectivity management.',
            icon: <Briefcase size={28} />,
            color: 'amber',
            details: '99.8% Load Accuracy',
            action: () => onNavigate('Baggage Handling')
        }
    ];

    const staffActivity = [
        { staff: 'Emily Chen', role: 'Ground Control', location: 'Gate B1', status: 'On Duty' },
        { staff: 'Mark Wilson', role: 'Baggage Handler', location: 'Terminal 2', status: 'On Duty' },
        { staff: 'David Kim', role: 'Maintenance', location: 'Runway 2', status: 'Technical' },
        { staff: 'Lisa Park', role: 'Security', location: 'Terminal 1', status: 'On Duty' }
    ];

    return (
        <div className="section-page-premium">
            <header className="page-header-refined">
                <div>
                    <h1>Ground Operations Center</h1>
                    <p>Orchestrating terminal flow and airside logistical excellence</p>
                </div>
                <div className="header-actions">
                    <div className="search-compact">
                        <Search size={16} />
                        <input placeholder="Search ops resources..." />
                    </div>
                </div>
            </header>

            <div className="stats-row-premium">
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`stat-card-glass ${stat.color}`}
                    >
                        <div className="stat-glass-icon">{stat.icon}</div>
                        <div className="stat-glass-body">
                            <div className="stat-glass-val">{stat.value}</div>
                            <div className="stat-glass-label">{stat.label}</div>
                        </div>
                        <div className="stat-glass-trend">
                            <TrendingUp size={12} />
                            {stat.trend}
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="main-ops-grid">
                <div className="ops-modules-column">
                    <div className="column-title-wrap">
                        <Zap size={18} />
                        <h3>Operational Modules</h3>
                    </div>
                    <div className="ops-module-grid">
                        {modules.map((module, index) => (
                            <motion.div
                                key={index}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`ops-modern-card ${module.color}`}
                                onClick={module.action}
                            >
                                <div className="ops-card-top">
                                    <div className="ops-card-icon">{module.icon}</div>
                                    <div className="ops-card-arrow"><ArrowRight size={20} /></div>
                                </div>
                                <div className="ops-card-mid">
                                    <h4>{module.title}</h4>
                                    <p>{module.description}</p>
                                </div>
                                <div className="ops-card-foot">
                                    <span className="dot" />
                                    {module.details}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="ops-activity-column">
                    <div className="column-title-wrap">
                        <Activity size={18} />
                        <h3>Asset Pulse</h3>
                    </div>
                    <div className="glass-feed">
                        {staffActivity.map((staff, index) => (
                            <div key={index} className="glass-feed-item">
                                <div className="feed-avatar">
                                    {staff.staff.charAt(0)}
                                </div>
                                <div className="feed-content">
                                    <div className="feed-user">{staff.staff}</div>
                                    <div className="feed-meta">{staff.role} • {staff.location}</div>
                                </div>
                                <div className="feed-status">
                                    <span className={`status-pill-mini ${(staff.status || 'Active').toLowerCase()}`}>
                                        {staff.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                        <button className="view-full-registry">
                            View Full Staff Directory
                        </button>
                    </div>

                    <div className="ops-alert-banner">
                        <AlertTriangle size={20} />
                        <div>
                            <h4>System Notice</h4>
                            <p>Peak flow anticipated in Terminal 4 between 16:00 - 18:00.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GroundOperationsPage;
