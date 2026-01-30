import React from 'react';
import {
    Users, Shield, Key, Settings, Activity, TrendingUp,
    Clock, CheckCircle, Zap, ArrowRight, ShieldCheck,
    Lock, UserCheck, Search, Info
} from 'lucide-react';
import { motion } from 'framer-motion';
import './SectionPages.css';

const AdministrationPage = ({ onNavigate }) => {
    const stats = [
        { label: 'Total Users', value: '45', icon: <Users size={20} />, trend: '+5', color: 'blue' },
        { label: 'Active Roles', value: '8', icon: <Shield size={20} />, trend: '+2', color: 'purple' },
        { label: 'Permissions', value: '24', icon: <Key size={20} />, trend: '0', color: 'amber' },
        { label: 'Security Health', value: '98%', icon: <ShieldCheck size={20} />, trend: '+2%', color: 'emerald' }
    ];

    const modules = [
        {
            title: 'User Registry',
            description: 'Strategic management of system accounts, authentication states, and user lifecycle.',
            icon: <Users size={28} />,
            color: 'blue',
            details: '42 / 45 Active',
            action: () => onNavigate('Users')
        },
        {
            title: 'Role Hierarchy',
            description: 'Define organizational structures, responsibilities, and access level distributions.',
            icon: <Shield size={28} />,
            color: 'purple',
            details: '8 Tactical Roles',
            action: () => onNavigate('Roles')
        },
        {
            title: 'Control Matrix',
            description: 'Precision mapping of permissions across modules to ensure operational security.',
            icon: <Key size={28} />,
            color: 'amber',
            details: '24 Rules Configured',
            action: () => onNavigate('Permissions')
        }
    ];

    const recentActivity = [
        { user: 'Admin Console', action: 'Global Policy Update', time: '5 mins ago', type: 'config' },
        { user: 'Sarah Miller', action: 'Elevated Manager Permissions', time: '15 mins ago', type: 'update' },
        { user: 'System Bot', action: 'Audit Log Compiled', time: '1 hour ago', type: 'create' },
        { user: 'Mike Ross', action: 'Deactivated Stale Account', time: '2 hours ago', type: 'delete' }
    ];

    return (
        <div className="section-page-premium">
            <header className="page-header-refined">
                <div>
                    <h1>System Administration</h1>
                    <p>Governance, security orchestration, and user access management</p>
                </div>
                <div className="header-actions">
                    <div className="search-compact">
                        <Search size={16} />
                        <input placeholder="Search admin resources..." />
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
                        <h3>Admin Control Modules</h3>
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
                        <h3>Governance Audit Trail</h3>
                    </div>
                    <div className="glass-feed">
                        {recentActivity.map((activity, index) => (
                            <div key={index} className="glass-feed-item">
                                <div className={`feed-avatar`} style={{ background: '#f8fafc', color: '#1e293b' }}>
                                    {activity.user.charAt(0)}
                                </div>
                                <div className="feed-content">
                                    <div className="feed-user">{activity.user}</div>
                                    <div className="feed-meta">{activity.action}</div>
                                </div>
                                <div className="feed-status">
                                    <span className={`status-pill-mini ${activity.type}`}>
                                        {activity.time}
                                    </span>
                                </div>
                            </div>
                        ))}
                        <button className="view-full-registry">
                            Access Comprehensive Audit Logs
                        </button>
                    </div>

                    <div className="ops-alert-banner" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534' }}>
                        <ShieldCheck size={20} />
                        <div>
                            <h4>Security Baseline</h4>
                            <p>Global security protocols are current. No pending breaches detected.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdministrationPage;
