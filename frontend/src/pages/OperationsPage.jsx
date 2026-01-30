import React from 'react';
import {
    Plane, MapPin, Calendar, Clock, TrendingUp,
    Activity, ArrowRight, Search, Zap, Globe,
    ChevronRight, Info
} from 'lucide-react';
import { motion } from 'framer-motion';
import './SectionPages.css';

const OperationsPage = ({ onNavigate }) => {
    const stats = [
        { label: 'Active Flights', value: '12', icon: <Plane size={20} />, trend: '+3', color: 'blue' },
        { label: 'Flight Routes', value: '28', icon: <MapPin size={20} />, trend: '+5', color: 'emerald' },
        { label: 'Scheduled Today', value: '45', icon: <Calendar size={20} />, trend: '+8', color: 'purple' },
        { label: 'On-Time Rate', value: '94%', icon: <Clock size={20} />, trend: '+2%', color: 'amber' }
    ];

    const modules = [
        {
            title: 'Flight Operations',
            description: 'Strategic management of active flights, real-time tracking, and emergency coordination.',
            icon: <Plane size={28} />,
            color: 'blue',
            details: '12 Active / 156 Total',
            action: () => onNavigate('Flights')
        },
        {
            title: 'Route Matrix',
            description: 'Configure global destinations, optimized flight paths, and regional corridors.',
            icon: <MapPin size={28} />,
            color: 'emerald',
            details: '28 Active Routes',
            action: () => onNavigate('Flight Routes')
        },
        {
            title: 'Schedule Sequencing',
            description: 'Automated slot allocation and tactical time-table management for peak efficiency.',
            icon: <Calendar size={28} />,
            color: 'purple',
            details: '45 Slots Today',
            action: () => onNavigate('Flight Schedule')
        }
    ];

    const liveFlights = [
        { flight: 'BA-249', route: 'LHR → JFK', status: 'In Flight', eta: '2h 15m', progress: 65 },
        { flight: 'LH-112', route: 'BER → HND', status: 'Boarding', eta: '30m', progress: 10 },
        { flight: 'AF-445', route: 'DXB → SYD', status: 'Delayed', eta: '45m', progress: 5 },
        { flight: 'EK-201', route: 'CDG → LAX', status: 'On Time', eta: '1h 30m', progress: 40 }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            className="section-page-premium"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <header className="page-header-refined">
                <div>
                    <h1>Operations Command</h1>
                    <div className="header-sub-row" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.5rem' }}>
                        <p style={{ margin: 0 }}>Real-time aviation logistics and fleet orchestration</p>
                        <div className="live-data-badge">
                            <span className="dot"></span>
                            LIVE TELEMETRY ACTIVE
                        </div>
                    </div>
                </div>
                <div className="header-actions">
                    <div className="search-compact">
                        <Search size={16} />
                        <input placeholder="Search ops assets..." />
                    </div>
                </div>
            </header>

            <div className="stats-row-premium">
                {stats.map((stat, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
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
                        <h3>Operational Control Modules</h3>
                    </div>
                    <div className="ops-module-grid">
                        {modules.map((module, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                whileHover={{ scale: 1.02, translateY: -5 }}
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
                        <h3>Live Fleet Pulse</h3>
                    </div>
                    <div className="glass-feed">
                        {liveFlights.map((flight, index) => (
                            <motion.div
                                key={index}
                                className="glass-feed-item"
                                variants={itemVariants}
                            >
                                <div className="feed-avatar">
                                    <Plane size={18} />
                                </div>
                                <div className="feed-content">
                                    <div className="feed-user">{flight.flight}</div>
                                    <div className="feed-meta">{flight.route} • ETA: {flight.eta}</div>
                                    <div className="progress-bar-mini" style={{ height: '4px', background: '#f1f5f9', borderRadius: '2px', marginTop: '8px' }}>
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${flight.progress}%`,
                                                height: '100%',
                                                background: flight.status === 'Delayed' ? '#ef4444' : '#3b82f6',
                                                borderRadius: '2px'
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="feed-status">
                                    <span className={`status-pill-mini ${flight.status.toLowerCase().replace(' ', '-')}`}>
                                        {flight.status}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                        <button className="view-full-registry">
                            View Full Flight Registry
                        </button>
                    </div>

                    <div className="ops-alert-banner">
                        <Info size={20} />
                        <div>
                            <h4>Tactical Briefing</h4>
                            <p>All trans-atlantic corridors are clear. No significant weather deviations reported.</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default OperationsPage;

