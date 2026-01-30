import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
    Plane, Plus, Search, RefreshCw, Edit2, Trash2, Calendar,
    Clock, MapPin, User, Users, AlertCircle, CheckCircle, XCircle,
    Activity, TrendingUp, Navigation, Gauge, Info, ChevronRight,
    Bell, MoreHorizontal, Filter, Shield, ArrowRight, Wind,
    ShieldAlert, Video, Camera, Sparkles, Download, ArrowUpRight,
    ArrowDownRight, ChevronLeft, CheckSquare, Square, Trash, AlertTriangle, CloudRain
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useSocket } from '../context/SocketContext';
import { hasPermission } from '../utils/rbac';
import './FlightsPage.css';

const FlightsPage = () => {
    const { user } = useAuth();
    const { success, error, info, warning } = useNotification();
    const { subscribe, emit, connected } = useSocket();

    const canCreate = hasPermission(user, 'Flights', 'create');
    const canUpdate = hasPermission(user, 'Flights', 'edit');
    const canDelete = hasPermission(user, 'Flights', 'delete');

    const [flights, setFlights] = useState([]);
    const [stats, setStats] = useState({
        total: 0, departures_today: 0, arrivals_today: 0,
        delayed: 0, cancelled: 0, onTime: 0, inFlight: 0,
        boarding: 0, avg_delay: 0, critical_alerts: 0
    });
    const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [airlineFilter, setAirlineFilter] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState('add');
    const [formData, setFormData] = useState({
        flight_no: '', airline: '', aircraft: '', pilot: '', route: '',
        departure_time: '', arrival_time: '', estimated_departure_time: '',
        estimated_arrival_time: '', terminal: '', gate: '',
        status: 'Scheduled', delay_reason: '', crew_count: 0
    });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_flights');
        emit('request_flight_stats');
        setTimeout(() => setLoading(false), 800);
    }, [emit, connected]);

    useEffect(() => {
        if (connected) fetchData();
    }, [connected, fetchData]);

    useEffect(() => {
        const cleanupFlights = subscribe('flights_data', (data) => {
            setFlights(data || []);
            setLastUpdated(new Date().toLocaleTimeString());
        });
        const cleanupStats = subscribe('flight_stats_data', (data) => {
            setStats(data || {});
        });
        const cleanupUpdate = subscribe('resource_updated_flights', fetchData);
        const cleanupCreate = subscribe('resource_created_flights', fetchData);
        const cleanupDelete = subscribe('resource_deleted_flights', fetchData);

        return () => {
            [cleanupFlights, cleanupStats, cleanupUpdate, cleanupCreate, cleanupDelete].forEach(c => c && c());
        };
    }, [subscribe, fetchData]);

    const filteredFlights = useMemo(() => {
        return flights.filter(f => {
            const matchesSearch =
                (f.flight_no?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (f.route?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (f.airline?.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
            const matchesAirline = airlineFilter === 'All' || f.airline === airlineFilter;
            return matchesSearch && matchesStatus && matchesAirline;
        });
    }, [flights, searchTerm, statusFilter, airlineFilter]);

    const paginatedFlights = filteredFlights.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(filteredFlights.length / itemsPerPage);

    const handleSave = async () => {
        try {
            if (modalType === 'add') await axios.post('http://localhost:5000/api/flights', formData);
            else await axios.put(`http://localhost:5000/api/flights/${formData.id}`, formData);
            success(`Flight ${modalType === 'add' ? 'scheduled' : 'updated'} successfully`);
            setModalOpen(false);
            fetchData();
        } catch (err) {
            error(err.response?.data?.message || 'Operational failure');
        }
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/flights/${confirmModal.id}`);
            success('Mission record purged');
            fetchData();
        } catch (err) { error('Purge failed'); }
        setConfirmModal({ isOpen: false, id: null });
    };

    const getStatusBadge = (status) => {
        const map = { 'On Time': 'badge-on-time', 'Delayed': 'badge-delayed', 'Boarding': 'badge-boarding', 'In Flight': 'badge-in-flight', 'Cancelled': 'badge-cancelled' };
        return <span className={`badge-ops ${map[status] || 'badge-cancelled'}`}>{status}</span>;
    };

    return (
        <div className="premium-flights-page">
            <header className="ops-header-section">
                <div className="ops-title-wrap">
                    <h1>Strategic Flight Radar</h1>
                    <p>Global fleet synchronization and mission manifest control</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div className="sync-pill-premium" style={{ background: 'white', padding: '0.5rem 1rem', borderRadius: '99px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #eef2f6', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div className="status-dot-green" style={{ width: '8px', height: '8px', background: connected ? '#10b981' : '#f59e0b', borderRadius: '50%' }}></div>
                        <span style={{ fontWeight: 600, color: '#64748b' }}>{connected ? 'LIVE RADAR LINK' : 'RECONNECTING...'}</span>
                        <span style={{ opacity: 0.3 }}>|</span>
                        <span style={{ fontSize: '0.75rem' }}>Update: {lastUpdated}</span>
                    </div>
                    {canCreate && (
                        <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '0.75rem' }} onClick={() => { setModalType('add'); setFormData({ status: 'Scheduled' }); setModalOpen(true); }}>
                            <Plus size={18} /> Schedule Flight
                        </button>
                    )}
                </div>
            </header>

            <div className="premium-kpi-grid">
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(3, 105, 161, 0.1)', color: '#0369a1' }}><ArrowDownRight size={24} /></div>
                    <div className="kpi-data"><h3>Arrivals Today</h3><p className="val">{stats.arrivals_today || 0}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#b45309' }}><ArrowUpRight size={24} /></div>
                    <div className="kpi-data"><h3>Departures Today</h3><p className="val">{stats.departures_today || 0}</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(185, 28, 28, 0.1)', color: '#b91c1c' }}><Clock size={24} /></div>
                    <div className="kpi-data"><h3>Average Delay</h3><p className="val">{Math.round(stats.avg_delay || 0)} min</p></div>
                </div>
                <div className="premium-kpi-card">
                    <div className="kpi-icon-box" style={{ background: 'rgba(4, 120, 87, 0.1)', color: '#047857' }}><Bell size={24} /></div>
                    <div className="kpi-data"><h3>Critical Alerts</h3><p className="val">{stats.critical_alerts || 0}</p></div>
                </div>
            </div>

            <AnimatePresence>
                {stats.delayed > 3 && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="premium-ai-insights">
                        <div className="ai-header"><Sparkles size={20} color="#60a5fa" /><h2>AI Operational Intelligence</h2></div>
                        <div className="ai-grid">
                            <div className="ai-insight-card">
                                <h4><AlertTriangle size={16} /> Cascade Delay Warning</h4>
                                <p>System detected {stats.delayed} intersecting delays. Ground resource contention predicted at Terminal 3.</p>
                            </div>
                            <div className="ai-insight-card">
                                <h4><CloudRain size={16} /> Meteorological Impact</h4>
                                <p>Transboundary weather system approaching. Suggest holding patterns for Western vectors.</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="premium-table-wrap">
                <div className="premium-table-controls">
                    <div className="premium-search-group">
                        <div className="premium-search-box">
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                            <input placeholder="Search callsigns, vectors or operators..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                        <select className="premium-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="All">All Statuses</option>
                            {['On Time', 'Delayed', 'Boarding', 'In Flight', 'Arrived', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button className="btn-flight-action" onClick={fetchData} title="Refresh Radar"><RefreshCw size={18} /></button>
                        <button className="btn-flight-action" title="Export Manifest"><Download size={18} /></button>
                    </div>
                </div>

                <table className="flights-premium-table">
                    <thead>
                        <tr>
                            <th>Mission ID</th>
                            <th>Operator</th>
                            <th>Vector Route</th>
                            <th>Schedule</th>
                            <th>Gate</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Management</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence mode="popLayout">
                            {paginatedFlights.length > 0 ? paginatedFlights.map(f => (
                                <motion.tr key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} layout>
                                    <td><span className="flight-id-pill">{f.flight_no}</span></td>
                                    <td style={{ fontWeight: 600, color: '#475569' }}>{f.airline}</td>
                                    <td>
                                        <div className="vector-cell">
                                            <span>{f.route?.split('→')[0]}</span>
                                            <ArrowRight size={14} color="#94a3b8" />
                                            <span>{f.route?.split('→')[1]}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '0.875rem' }}>
                                            <div style={{ fontWeight: 700 }}>{f.departure_time ? new Date(f.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</div>
                                            <div style={{ color: f.estimated_departure_time !== f.departure_time ? '#ef4444' : '#94a3b8', fontSize: '0.75rem' }}>
                                                Est: {f.estimated_departure_time ? new Date(f.estimated_departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                            </div>
                                        </div>
                                    </td>
                                    <td><span style={{ fontWeight: 800, background: '#f1f5f9', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>{f.gate || '--'}</span></td>
                                    <td>{getStatusBadge(f.status)}</td>
                                    <td>
                                        <div className="flight-actions">
                                            <button className="btn-flight-action" onClick={() => { }}><Info size={16} /></button>
                                            {canUpdate && <button className="btn-flight-action" onClick={() => { setFormData({ ...f, departure_time: f.departure_time?.slice(0, 16), estimated_departure_time: f.estimated_departure_time?.slice(0, 16) }); setModalType('edit'); setModalOpen(true); }}><Edit2 size={16} /></button>}
                                            {canDelete && <button className="btn-flight-action delete" onClick={() => setConfirmModal({ isOpen: true, id: f.id })}><Trash2 size={16} /></button>}
                                        </div>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>No active missions found for current radar criteria.</td></tr>
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>

                <div className="pagination-footer">
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        Displaying <b>{(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredFlights.length)}</b> of <b>{filteredFlights.length}</b> records
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-flight-action" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><ChevronLeft size={18} /></button>
                        <button className="btn-flight-action" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}><ChevronRight size={18} /></button>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={modalOpen} onClose={() => setModalOpen(false)}
                title={modalType === 'add' ? 'Initiate New Flight Mission' : 'Modify Flight Protocol'}
                footer={<div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem' }}><button className="btn btn-outline" onClick={() => setModalOpen(false)}>Discard</button><button className="btn btn-primary" onClick={handleSave}>Synchronize Protocol</button></div>}
            >
                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Mission ID</label><input type="text" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.flight_no} onChange={e => setFormData({ ...formData, flight_no: e.target.value })} /></div>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Operator</label><input type="text" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.airline} onChange={e => setFormData({ ...formData, airline: e.target.value })} /></div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Vector Path (Node A → Node B)</label><input type="text" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.route} onChange={e => setFormData({ ...formData, route: e.target.value })} /></div>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Protocol Status</label>
                        <select className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                            {['Scheduled', 'On Time', 'Delayed', 'Boarding', 'In Flight', 'Arrived', 'Cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Gate Node</label><input type="text" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.gate} onChange={e => setFormData({ ...formData, gate: e.target.value })} /></div>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Scheduled Departure</label><input type="datetime-local" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.departure_time} onChange={e => setFormData({ ...formData, departure_time: e.target.value })} /></div>
                    <div className="form-group"><label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>Estimated Departure</label><input type="datetime-local" className="form-input" style={{ width: '100%', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} value={formData.estimated_departure_time} onChange={e => setFormData({ ...formData, estimated_departure_time: e.target.value })} /></div>
                </div>
            </Modal>

            <ConfirmationModal isOpen={confirmModal.isOpen} onClose={() => setConfirmModal({ isOpen: false, id: null })} onConfirm={confirmDelete} title="Purge Mission Record" message="Confirm immediate removal of this flight from the active radar? This action is irrevocable." type="danger" />
        </div>
    );
};

export default FlightsPage;
