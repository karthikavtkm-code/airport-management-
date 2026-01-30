import React, { useState } from 'react';
import {
    FileText, BarChart3, PieChart as PieChartIcon, TrendingUp, Download, Filter,
    Search, Eye, MoreHorizontal, Calendar, AlertCircle, Plane, Users, DollarSign, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import FlightReportsView from './FlightReportsView';
import PassengerReportsView from './PassengerReportsView';
import DelayReportsView from './DelayReportsView';
import RevenueReportsView from './RevenueReportsView';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const ReportsPage = ({ initialTab = 'dashboard' }) => {
    const [activeTab, setActiveTab] = useState(initialTab); // dashboard | files | flight-reports | passenger-reports

    React.useEffect(() => {
        setActiveTab(initialTab);
    }, [initialTab]);
    const [filterCategory, setFilterCategory] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    // --- Mock Data for Charts ---
    const flightStatusData = [
        { name: 'On Time', value: 45, color: '#10b981' },
        { name: 'Delayed', value: 12, color: '#f59e0b' },
        { name: 'Cancelled', value: 3, color: '#ef4444' },
        { name: 'Boarding', value: 8, color: '#3b82f6' }
    ];

    const revenueData = [
        { name: 'Mon', revenue: 45000 },
        { name: 'Tue', revenue: 52000 },
        { name: 'Wed', revenue: 49000 },
        { name: 'Thu', revenue: 62000 },
        { name: 'Fri', revenue: 78000 },
        { name: 'Sat', revenue: 85000 },
        { name: 'Sun', revenue: 71000 },
    ];

    const paxData = [
        { time: '06:00', pax: 120 },
        { time: '09:00', pax: 450 },
        { time: '12:00', pax: 380 },
        { time: '15:00', pax: 520 },
        { time: '18:00', pax: 600 },
        { time: '21:00', pax: 340 },
    ];

    const delayReasonData = [
        { name: 'Weather', hours: 45 },
        { name: 'Technical', hours: 32 },
        { name: 'Crew', hours: 18 },
        { name: 'ATC', hours: 25 },
        { name: 'Logistics', hours: 12 },
    ];

    // --- Mock Data for Lists ---
    const delayedFlights = [
        { id: 'FL-203', route: 'JFK -> LHR', reason: 'Technical', duration: '2h 15m' },
        { id: 'FL-405', route: 'DXB -> SIN', reason: 'Weather', duration: '1h 45m' },
        { id: 'FL-112', route: 'LHR -> CDG', reason: 'Late Aircraft', duration: '45m' },
    ];

    const topRoutes = [
        { route: 'JFK - LHR', pax: 1250, revenue: '$850k' },
        { route: 'LHR - DXB', pax: 980, revenue: '$720k' },
        { route: 'DXB - SIN', pax: 850, revenue: '$640k' },
    ];

    // --- Existing Reports List Logic ---
    const categories = [
        { id: 'All', label: 'All Reports' },
        { id: 'Operations', label: 'Operations', color: '#3b82f6', bg: '#eff6ff' },
        { id: 'Passenger', label: 'Passenger', color: '#f97316', bg: '#fff7ed' },
        { id: 'Security', label: 'Security', color: '#ef4444', bg: '#fef2f2' },
        { id: 'Financial', label: 'Financial', color: '#10b981', bg: '#ecfdf5' },
        { id: 'Analytics', label: 'Analytics', color: '#8b5cf6', bg: '#f5f3ff' }
    ];

    const [reports, setReports] = useState([
        { id: 'R-OPS-001', name: 'Flight Manifest Summary', category: 'Operations', date: '2024-03-20', status: 'Ready', format: 'PDF', size: '2.4 MB' },
        { id: 'R-PAX-001', name: 'Daily Booking Volume', category: 'Passenger', date: '2024-03-20', status: 'Ready', format: 'PDF', size: '1.8 MB' },
        { id: 'R-SEC-001', name: 'Security Incident Log', category: 'Security', date: '2024-03-20', status: 'Ready', format: 'Encrypted PDF', size: '0.8 MB' },
        { id: 'R-FIN-001', name: 'Daily Revenue Report', category: 'Financial', date: '2024-03-19', status: 'Ready', format: 'Excel', size: '0.5 MB' },
    ]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [selectedItem, setSelectedItem] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
    const [formData, setFormData] = useState({});

    const filteredReports = reports.filter(r =>
        (filterCategory === 'All' || r.category === filterCategory) &&
        (r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.id.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

    // --- Actions ---
    const handleCreate = () => {
        setModalMode('add');
        setFormData({});
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setModalMode('edit');
        setSelectedItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            id,
            title: 'Delete Report',
            message: 'Are you sure you want to delete this report? This action cannot be undone.'
        });
    };

    const handleConfirmDelete = () => {
        setReports(prev => prev.filter(r => r.id !== confirmModal.id));
        setConfirmModal({ isOpen: false, id: null });
    };

    const handleSave = () => {
        if (modalMode === 'edit' && selectedItem) {
            setReports(prev => prev.map(r => r.id === selectedItem.id ? { ...r, ...formData } : r));
        } else {
            const newId = `R-GEN-${Math.floor(Math.random() * 1000)}`;
            const newItem = {
                id: newId,
                date: new Date().toISOString().split('T')[0],
                status: 'Ready',
                format: 'PDF',
                size: '0.0 MB',
                ...formData
            };
            setReports(prev => [...prev, newItem]);
        }
        setShowModal(false);
    };

    return (
        <div className="reports-page" style={{ padding: '1.5rem', maxWidth: '1600px', margin: '0 auto' }}>
            {/* Header */}
            <div className="reports-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <div className="tab-switcher">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`btn-tactical-mode ${activeTab === 'dashboard' ? 'active' : ''}`}
                    >
                        Master Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('files')}
                        className={`btn-tactical-mode ${activeTab === 'files' ? 'active' : ''}`}
                    >
                        Report Archive
                    </button>
                    <button
                        onClick={() => setActiveTab('flight-analytics')}
                        className={`btn-tactical-mode ${activeTab === 'flight-analytics' ? 'active' : ''}`}
                    >
                        Flight Logs
                    </button>
                    <button
                        onClick={() => setActiveTab('passenger-analytics')}
                        className={`btn-tactical-mode ${activeTab === 'passenger-analytics' ? 'active' : ''}`}
                    >
                        Pax Intel
                    </button>
                    <button
                        onClick={() => setActiveTab('delay-analytics')}
                        className={`btn-tactical-mode ${activeTab === 'delay-analytics' ? 'active' : ''}`}
                    >
                        Delay Analysis
                    </button>
                    <button
                        onClick={() => setActiveTab('revenue-analytics')}
                        className={`btn-tactical-mode ${activeTab === 'revenue-analytics' ? 'active' : ''}`}
                    >
                        Revenue Stats
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '12px', color: '#3b82f6' }}><Plane size={24} /></div>
                    <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Flights</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>142</div>
                    </div>
                </div>
                <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '12px', background: '#fff7ed', borderRadius: '12px', color: '#f97316' }}><Users size={24} /></div>
                    <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Passengers Today</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>12,450</div>
                    </div>
                </div>
                <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '12px', background: '#fef2f2', borderRadius: '12px', color: '#ef4444' }}><Clock size={24} /></div>
                    <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Delays</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>15</div>
                    </div>
                </div>
                <div className="stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '12px', color: '#10b981' }}><DollarSign size={24} /></div>
                    <div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Daily Revenue</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>$485k</div>
                    </div>
                </div>
            </div>

            {activeTab === 'dashboard' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="dashboard-view">
                    {/* Charts Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>

                        {/* Flight Status */}
                        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Flight Status Distribution</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={flightStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                        {flightStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Revenue Trends */}
                        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Revenue Trend (Weekly)</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Passenger Flow */}
                        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Passenger Peak Hours</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={paxData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '10px', border: 'none' }} />
                                    <Bar dataKey="pax" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Delay Analysis */}
                        <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Delay Analysis (Hours)</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart layout="vertical" data={delayReasonData}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={80} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '10px', border: 'none' }} />
                                    <Bar dataKey="hours" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Bottom Section: Alerts & Tables */}
                    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
                        {/* Alerts Panel */}
                        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--border-light)', padding: '1.5rem' }}>
                            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <AlertCircle size={18} color="var(--danger)" /> System Alerts
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ padding: '0.8rem', background: '#fef2f2', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#991b1b' }}>Flight Delayed &gt; 2h</div>
                                    <div style={{ fontSize: '0.75rem', color: '#b91c1c' }}>FL-203 (Technical Issue)</div>
                                </div>
                                <div style={{ padding: '0.8rem', background: '#fff7ed', borderRadius: '8px', borderLeft: '3px solid #f97316' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#9a3412' }}>Revenue Target Risk</div>
                                    <div style={{ fontSize: '0.75rem', color: '#c2410c' }}>Daily target 85% met</div>
                                </div>
                                <div style={{ padding: '0.8rem', background: '#eff6ff', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e40af' }}>Passenger Report</div>
                                    <div style={{ fontSize: '0.75rem', color: '#1d4ed8' }}>High traffic at Gate A12</div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Delays Table */}
                        <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid var(--border-light)', padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Critical Delays</h3>
                                <button style={{ border: 'none', background: 'transparent', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>View All</button>
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ background: '#f8fafc' }}>
                                    <tr>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Flight</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Route</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reason</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {delayedFlights.map((f, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                            <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: 700 }}>{f.id}</td>
                                            <td style={{ padding: '0.8rem', fontSize: '0.9rem' }}>{f.route}</td>
                                            <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#ef4444' }}>{f.reason}</td>
                                            <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: 600 }}>{f.duration}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </motion.div>
            )}

            {activeTab === 'files' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {/* Filters */}
                    <div className="reports-list" style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-light)', overflow: 'hidden', marginTop: '1rem' }}>
                        <table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-light)' }}>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Report Name</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Category</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Generated</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Format / Size</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredReports.map((report, idx) => (
                                    <tr key={report.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '8px' }}><FileText size={18} /></div>
                                                <div>
                                                    <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{report.name}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{report.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{report.category}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{report.date}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}><span style={{ padding: '4px 8px', borderRadius: '4px', background: '#dcfce7', color: '#166534', fontSize: '0.8rem' }}>{report.status}</span></td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{report.format} • {report.size}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}
            {activeTab === 'flight-analytics' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <FlightReportsView />
                </motion.div>
            )}
            {activeTab === 'passenger-analytics' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <PassengerReportsView />
                </motion.div>
            )}
            {activeTab === 'delay-analytics' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <DelayReportsView />
                </motion.div>
            )}
            {activeTab === 'revenue-analytics' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <RevenueReportsView />
                </motion.div>
            )}
            {/* Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={modalMode === 'add' ? 'Generate New Report' : 'Edit Report Details'}
                footer={
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button className="btn-outline" onClick={() => setShowModal(false)} style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'white' }}>Cancel</button>
                        <button className="btn-primary" onClick={handleSave} style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white' }}>{modalMode === 'add' ? 'Generate' : 'Save Changes'}</button>
                    </div>
                }
            >
                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Report Name</label>
                        <input type="text" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Category</label>
                        <select value={formData.category || 'Operations'} onChange={e => setFormData({ ...formData, category: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                            <option>Operations</option>
                            <option>Passenger</option>
                            <option>Security</option>
                            <option>Financial</option>
                            <option>Analytics</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Format</label>
                        <select value={formData.format || 'PDF'} onChange={e => setFormData({ ...formData, format: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                            <option>PDF</option>
                            <option>Excel</option>
                            <option>CSV</option>
                        </select>
                    </div>
                </div>
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
                confirmLabel="Delete Report"
            />
        </div>
    );
};

export default ReportsPage;
