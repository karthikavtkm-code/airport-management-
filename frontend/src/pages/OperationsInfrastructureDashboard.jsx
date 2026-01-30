import React, { useState, useEffect, useCallback } from 'react';
import {
    Users, Shield, Briefcase, PenTool, Layout, ArrowRight,
    Server, Monitor, Plane, Activity, Bell, Search, Filter,
    Download, Clock, AlertTriangle, CheckCircle, MapPin, Plus,
    Navigation, Info, ShieldAlert, Zap, Globe, HardHat, Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';
import RunwayManagementDashboard from './RunwayManagementDashboard';
import BaggagePersonnelDashboard from './BaggagePersonnelDashboard';
import SecurityDashboard from './SecurityDashboard';
import './OperationsInfrastructureDashboard.css';

const sanitizeData = (data) => {
    const sanitized = {};
    if (!data) return sanitized;
    Object.keys(data).forEach(key => {
        sanitized[key] = data[key] === null ? '' : data[key];
    });
    return sanitized;
};

const InfrastructureEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState({
        name: '', role: '', status: 'Active', area: '', shift: '',
        issue: '', priority: 'Medium', technician: '', gate: '',
        flight: '', time: '', staff: '', route: '', queue: 'Low',
        ...sanitizeData(initialData)
    });

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    const isStaffGroup = ['Ground Staff', 'Security Personnel', 'Baggage Handling Personnel', 'Maintenance Personnel'].includes(modalType);

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSave(localData); }} id="infraForm">
            <div className="form-grid" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Resource / Personnel Name</label>
                    <input
                        type="text"
                        placeholder="Identify system resource"
                        value={localData.name || ''}
                        onChange={(e) => handleChange('name', e.target.value)}
                        required
                    />
                </div>

                {isStaffGroup && (
                    <>
                        <div className="form-group">
                            <label>Operational Role</label>
                            <input
                                type="text"
                                placeholder="e.g. Lead Dispatcher"
                                value={localData.role || ''}
                                onChange={(e) => handleChange('role', e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Shift Schedule</label>
                            <input
                                type="text"
                                placeholder="e.g. ALPHA (06:00 - 14:00)"
                                value={localData.shift || ''}
                                onChange={(e) => handleChange('shift', e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label>Designated Sector</label>
                            <input
                                type="text"
                                placeholder="e.g. West Ramp, Terminal 1"
                                value={localData.area || ''}
                                onChange={(e) => handleChange('area', e.target.value)}
                            />
                        </div>
                    </>
                )}

                <div className="form-group">
                    <label>Operational Status</label>
                    <select
                        value={localData.status || 'Active'}
                        onChange={(e) => handleChange('status', e.target.value)}
                    >
                        <option value="Active">Operational / Active</option>
                        <option value="On Duty">On Duty</option>
                        <option value="Maintenance">Under Maintenance</option>
                        <option value="Closed">Restricted / Closed</option>
                        <option value="Operational">Flight Ready</option>
                        <option value="On Break">Technical Break</option>
                    </select>
                </div>
            </div>
        </form>
    );
};

const OperationsInfrastructureDashboard = ({ initialSection = 'staff' }) => {
    const [activeSection, setActiveSection] = useState(initialSection);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({});
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', id: null });

    const { user } = useAuth();
    const { success: notifySuccess, error: notifyError, info: notifyInfo } = useNotification();
    const { subscribe } = useSocket();

    const [staffData, setStaffData] = useState([]);
    const [securityData, setSecurityData] = useState([]);
    const [baggageData, setBaggageData] = useState([]);
    const [maintenanceData, setMaintenanceData] = useState([]);
    const [gatesData, setGatesData] = useState([]);
    const [countersData, setCountersData] = useState([]);
    const [runwayData, setRunwayData] = useState([]);
    const [terminalData, setTerminalData] = useState({ name: 'Terminal 1 Alpha', crowd: 'Optimized', facilities: [] });

    const resourceMap = {
        staff: 'ground-staff', security: 'security-staff', baggage: 'baggage-staff',
        maintenance: 'maintenance-staff', terminal: 'terminals', gates: 'gates',
        counters: 'counters', runway: 'runways'
    };

    const getModuleName = (section) => {
        const map = {
            staff: 'Ground Staff', security: 'Security Personnel', baggage: 'Baggage Handling Personnel',
            maintenance: 'Maintenance Personnel', terminal: 'Terminals', gates: 'Gates',
            counters: 'Check-in Counters', runway: 'Runways'
        };
        return map[section] || 'Ground Operations';
    };

    const moduleLabel = getModuleName(activeSection);

    const fetchData = useCallback(async () => {
        try {
            const endpoints = [
                'ground-staff', 'security-staff', 'baggage-staff', 'maintenance-staff',
                'terminals', 'gates', 'counters', 'runways'
            ].map(res => `http://localhost:5000/api/resources/${res}`);

            const results = await Promise.all(endpoints.map(ep => axios.get(ep).catch(() => ({ data: [] }))));

            setStaffData(results[0].data);
            setSecurityData(results[1].data);
            setBaggageData(results[2].data);
            setMaintenanceData(results[3].data);
            setGatesData(results[5].data);
            setCountersData(results[6].data);
            setRunwayData(results[7].data);

            if (results[4].data && results[4].data[0]) {
                setTerminalData(results[4].data[0]);
            }
        } catch (err) { console.error(err); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    useEffect(() => {
        const cleanups = Object.values(resourceMap).map(res =>
            subscribe(`resource_updated_${res}`, fetchData)
        );
        return () => cleanups.forEach(c => c && c());
    }, [subscribe, fetchData]);

    const openAddModal = () => {
        setEditItem(null);
        setFormData({ status: 'Active' });
        setShowModal(true);
    };

    const handleEdit = (section, id) => {
        let item;

        if (section === 'terminal') {
            // Terminal is a single object, not an array
            item = terminalData;
        } else {
            const dataSet = {
                staff: staffData, security: securityData, baggage: baggageData,
                maintenance: maintenanceData, gates: gatesData, counters: countersData, runway: runwayData
            }[section];
            item = dataSet.find(i => i.id === id);
        }

        if (item) {
            setEditItem(id);
            setFormData(item);
            setShowModal(true);
        }
    };

    const handleDelete = (section, id) => {
        setConfirmModal({
            isOpen: true,
            title: `Decommission ${getModuleName(section)}`,
            message: `Are you sure you want to remove this resource from active registry?`,
            id: id,
            section: section
        });
    };

    const handleConfirmDelete = async () => {
        try {
            const resType = resourceMap[confirmModal.section];
            await axios.delete(`http://localhost:5000/api/resources/${resType}/${confirmModal.id}`);
            notifySuccess(`${moduleLabel} decommissioned successfully.`);
            fetchData();
        } catch (err) {
            notifyError('Failed to decommission resource.');
        } finally {
            setConfirmModal({ isOpen: false, title: '', message: '', id: null });
        }
    };

    const handleSave = async (data) => {
        try {
            const resType = resourceMap[activeSection];
            if (editItem) {
                await axios.put(`http://localhost:5000/api/resources/${resType}/${editItem}`, data);
                notifySuccess(`${moduleLabel} configuration updated.`);
            } else {
                await axios.post(`http://localhost:5000/api/resources/${resType}`, data);
                notifySuccess(`New ${moduleLabel} deployed to sector.`);
            }
            setShowModal(false);
            fetchData();
        } catch (err) {
            notifyError(`Registry update failed: ${err.message}`);
        }
    };

    const StatusBadge = ({ status }) => {
        const styles = {
            'Active': 'ps-badge-success',
            'On Duty': 'ps-badge-success',
            'Operational': 'ps-badge-success',
            'Open': 'ps-badge-success',
            'Maintenance': 'ps-badge-warning',
            'Closed': 'ps-badge-danger',
            'Offline': 'ps-badge-danger',
            'Restricted': 'ps-badge-danger'
        };
        return <span className={`ps-badge ${styles[status] || 'ps-badge-info'}`}>{status}</span>;
    };

    const stats = {
        staffCount: staffData.length,
        maintenanceBacklog: maintenanceData.filter(m => m.priority === 'High').length,
        activeGates: gatesData.filter(g => g.status === 'Active').length
    };

    return (
        <div className="premium-infra-container">
            <header className="infra-header">
                <div className="infra-title-wrap">
                    <h1>Infrastructure Command</h1>
                    <p>Strategic management of terminal assets and ground resources</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-outline" style={{ borderRadius: '0.75rem' }}><Activity size={18} /> Asset Pulse</button>
                    <button className="btn btn-primary" style={{ borderRadius: '0.75rem' }} onClick={openAddModal}><Plus size={18} /> Deploy Asset</button>
                </div>
            </header>

            <div className="infra-nav">
                {[
                    { id: 'staff', label: 'Ground Staff', icon: Users },
                    { id: 'security', label: 'Security Command', icon: Shield },
                    { id: 'maintenance', label: 'Maintenance', icon: HardHat },
                    { id: 'baggage', label: 'Baggage Logistics', icon: Briefcase },
                    { id: 'terminal', label: 'Terminal Hub', icon: Terminal },
                    { id: 'gates', label: 'Boarding Gates', icon: Globe },
                    { id: 'counters', label: 'Check-in Desk', icon: Monitor },
                    { id: 'runway', label: 'Airside Control', icon: Activity }
                ].map(tab => (
                    <button
                        key={tab.id}
                        className={`infra-nav-btn ${activeSection === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveSection(tab.id)}
                    >
                        <tab.icon size={18} /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="infra-kpi-grid">
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}><Users size={24} /></div>
                    <div className="infra-kpi-content"><h3>Active Personnel</h3><p className="val">{stats.staffCount}</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><Shield size={24} /></div>
                    <div className="infra-kpi-content"><h3>Security Integrity</h3><p className="val">Optimal</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><PenTool size={24} /></div>
                    <div className="infra-kpi-content"><h3>Maint. Backlog</h3><p className="val">{stats.maintenanceBacklog}</p></div>
                </div>
                <div className="infra-kpi-card">
                    <div className="infra-kpi-icon" style={{ background: '#f8fafc', color: '#6366f1' }}><Zap size={24} /></div>
                    <div className="infra-kpi-content"><h3>Gate Utilization</h3><p className="val">{stats.activeGates}/{gatesData.length}</p></div>
                </div>
            </div>

            <div className="infra-surface">
                <div className="infra-table-header">
                    <div className="infra-search">
                        <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} size={20} />
                        <input
                            placeholder={`Search ${moduleLabel}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn-icon-premium"><Filter size={18} /></button>
                        <button className="btn-icon-premium"><Download size={18} /></button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeSection}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                    >
                        {['staff', 'maintenance', 'counters'].includes(activeSection) && (
                            <table className="infra-premium-table">
                                <thead>
                                    <tr>
                                        <th>Identifier</th>
                                        <th>Resource Identity</th>
                                        <th>Assignment / Role</th>
                                        <th>Sector / Gate</th>
                                        <th>Status State</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(activeSection === 'staff' ? staffData : (activeSection === 'maintenance' ? maintenanceData : countersData))
                                        .filter(item => item.name?.toLowerCase().includes(searchTerm.toLowerCase()))
                                        .map(item => (
                                            <tr key={item.id}>
                                                <td className="infra-id-cell">#ID-{item.id}</td>
                                                <td>
                                                    <div className="infra-user-cell">
                                                        <div className="infra-avatar">{item.name?.charAt(0)}</div>
                                                        <div style={{ fontWeight: 700 }}>{item.name}</div>
                                                    </div>
                                                </td>
                                                <td>{item.role || item.issue || item.route || '---'}</td>
                                                <td><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} opacity={0.5} /> {item.area || item.checkpoint || 'Terminal 1'}</div></td>
                                                <td><StatusBadge status={item.status} /></td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button className="btn-icon-premium" style={{ color: '#3b82f6' }} onClick={() => handleEdit(activeSection, item.id)}><PenTool size={16} /></button>
                                                        <button className="btn-icon-premium" style={{ color: '#ef4444' }} onClick={() => handleDelete(activeSection, item.id)}><AlertTriangle size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        )}

                        {activeSection === 'gates' && (
                            <div className="gate-grid">
                                {gatesData.map(gate => (
                                    <div key={gate.id} className="gate-premium-card">
                                        <div className="gate-badge"><StatusBadge status={gate.status} /></div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                                            <div style={{ width: '48px', height: '48px', background: '#3b82f6', color: 'white', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 900 }}>{gate.gate}</div>
                                            <div>
                                                <h3 style={{ margin: 0, fontSize: '0.8rem', opacity: 0.5, textTransform: 'uppercase' }}>Terminal Sector</h3>
                                                <div style={{ fontWeight: 700 }}>North Wing B</div>
                                            </div>
                                        </div>
                                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem', marginBottom: '1rem' }}>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, marginBottom: '4px' }}>CURRENT MISSION</div>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 800 }}>{gate.flight || 'STANDBY'}</div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b' }}><Clock size={14} /> {gate.time || '--:--'}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}><Users size={14} /> {gate.staff || 'AUTO'}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeSection === 'terminal' && (
                            <div className="terminal-layout">
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>{terminalData.name} Pulse</h2>
                                        <button
                                            className="btn-icon-premium"
                                            style={{ color: '#3b82f6', padding: '0.75rem' }}
                                            onClick={() => handleEdit('terminal', terminalData.id)}
                                            title="Edit Terminal Configuration"
                                        >
                                            <PenTool size={18} />
                                        </button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                        <div style={{ background: '#f0f9ff', padding: '1.5rem', borderRadius: '1.5rem' }}>
                                            <div style={{ fontSize: '0.8rem', color: '#0369a1', fontWeight: 700, textTransform: 'uppercase' }}>Crowd Density</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0369a1' }}>{terminalData.crowd}</div>
                                        </div>
                                        <div style={{ background: '#fdf2f8', padding: '1.5rem', borderRadius: '1.5rem' }}>
                                            <div style={{ fontSize: '0.8rem', color: '#9d174d', fontWeight: 700, textTransform: 'uppercase' }}>Health State</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#9d174d' }}>Optimal</div>
                                        </div>
                                    </div>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Live Sector Status</h3>
                                    {terminalData.facilities?.map((fac, i) => (
                                        <div key={i} className="facility-card">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '40px', height: '40px', background: 'white', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}><Activity size={18} color="#3b82f6" /></div>
                                                <span style={{ fontWeight: 700 }}>{fac.name}</span>
                                            </div>
                                            <StatusBadge status={fac.status} />
                                        </div>
                                    ))}
                                </div>
                                <div className="issue-reporter-card">
                                    <div className="issue-icon-box"><ShieldAlert size={40} /></div>
                                    <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Incident Command</h2>
                                    <p style={{ opacity: 0.7, fontSize: '0.95rem' }}>Instantly flag infrastructure hazards or security breaches to specialized rapid response teams.</p>
                                    <button className="btn btn-primary" style={{ width: '100%', padding: '1rem', borderRadius: '1rem', background: '#ef4444', border: 'none' }}>INITIATE CRISIS REPORT</button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'runway' && (
                            <RunwayManagementDashboard />
                        )}

                        {activeSection === 'security' && (
                            <SecurityDashboard />
                        )}

                        {activeSection === 'baggage' && (
                            <BaggagePersonnelDashboard />
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editItem ? `Calibrate ${moduleLabel}` : `Deploy New ${moduleLabel}`}
                footer={(
                    <div className="ps-modal-footer">
                        <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" form="infraForm" className="btn btn-primary">Authorize Registry</button>
                    </div>
                )}
            >
                {showModal && <InfrastructureEditForm modalType={moduleLabel} initialData={formData} onSave={handleSave} />}
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
};

export default OperationsInfrastructureDashboard;
