import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Plane, Search, Filter, RefreshCw, Clock, MapPin,
    AlertTriangle, CheckCircle, XCircle, Luggage, CloudRain,
    ArrowRight, Info, Bell, Edit2, Trash2, Plus, Sparkles,
    Activity, ArrowUpRight, ArrowDownRight, MoreHorizontal,
    ChevronLeft, ChevronRight, CheckSquare, Square, Download, Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';
import './FlightStatusDashboard.css';

const FlightStatusDashboard = () => {
    const { user } = useAuth();
    const { subscribe, emit, connected } = useSocket();
    const { success, error, info } = useNotification();

    // Permissions
    const canCreate = hasPermission(user, 'Flights', 'create');
    const canUpdate = hasPermission(user, 'Flights', 'edit');
    const canDelete = hasPermission(user, 'Flights', 'delete');

    // State
    const [flights, setFlights] = useState([]);
    const [stats, setStats] = useState({
        total: 0, departures_today: 0, arrivals_today: 0,
        delayed: 0, cancelled: 0, onTime: 0, inFlight: 0,
        boarding: 0, avg_delay: 0, critical_alerts: 0
    });
    const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

    // UI State
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [airlineFilter, setAirlineFilter] = useState('All');
    const [sortBy, setSortBy] = useState('departure_time');
    const [sortDir, setSortDir] = useState('desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [selectedRows, setSelectedRows] = useState([]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('add');
    const [formData, setFormData] = useState({
        flight_no: '', airline: '', aircraft: '', pilot: '', route: '',
        departure_time: '', arrival_time: '', estimated_departure_time: '',
        estimated_arrival_time: '', terminal: '', gate: '',
        status: 'Scheduled', delay_reason: '', crew_count: 0
    });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, type: 'single' });

    // Data Fetching
    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_flights');
        emit('request_flight_stats');
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchData();
        }
    }, [connected, fetchData]);

    useEffect(() => {
        const cleanupFlights = subscribe('flights_data', (data) => {
            setFlights(data || []);
            setLastUpdated(new Date().toLocaleTimeString());
        });
        const cleanupStats = subscribe('flight_stats_data', (data) => {
            setStats(data || {});
        });
        const cleanupUpdate = subscribe('resource_updated_flights', (updatedFlight) => {
            setFlights(prev => prev.map(f => String(f.id) === String(updatedFlight.id) ? { ...f, ...updatedFlight, updated_at: new Date().toISOString() } : f));
            setLastUpdated(new Date().toLocaleTimeString());
        });
        const cleanupCreate = subscribe('resource_created_flights', (newFlight) => {
            setFlights(prev => [newFlight, ...prev]);
        });
        const cleanupDelete = subscribe('resource_deleted_flights', ({ id }) => {
            setFlights(prev => prev.filter(f => String(f.id) !== String(id)));
        });

        return () => {
            if (cleanupFlights) cleanupFlights();
            if (cleanupStats) cleanupStats();
            if (cleanupUpdate) cleanupUpdate();
            if (cleanupCreate) cleanupCreate();
            if (cleanupDelete) cleanupDelete();
        };
    }, [subscribe, fetchData]);

    // Sorting & Filtering
    const airlines = useMemo(() => {
        const unique = [...new Set(flights.map(f => f.airline))].filter(Boolean);
        return ['All', ...unique];
    }, [flights]);

    const filteredFlights = useMemo(() => {
        return flights.filter(f => {
            const matchesSearch =
                (f.flight_no?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (f.route?.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (f.airline?.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
            const matchesAirline = airlineFilter === 'All' || f.airline === airlineFilter;
            return matchesSearch && matchesStatus && matchesAirline;
        }).sort((a, b) => {
            const valA = a[sortBy] || '';
            const valB = b[sortBy] || '';
            if (sortDir === 'asc') return valA > valB ? 1 : -1;
            return valA < valB ? 1 : -1;
        });
    }, [flights, searchTerm, statusFilter, airlineFilter, sortBy, sortDir]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredFlights.length / itemsPerPage);
    const paginatedFlights = filteredFlights.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // AI Insights Logic (Mock/Dynamic)
    const aiInsights = useMemo(() => {
        const insights = [];
        if (stats.delayed > 3) {
            insights.push({
                title: 'Delay Warning',
                content: `${stats.delayed} flights experiencing system-wide delays. Ground handling resource reallocation recommended.`,
                type: 'warning',
                icon: <AlertTriangle size={16} />
            });
        }
        if (stats.critical_alerts > 0) {
            insights.push({
                title: 'High Risk Alert',
                content: `Weather at LHR is causing incoming traffic congestion. Expect pattern holds for next 2 hours.`,
                type: 'danger',
                icon: <CloudRain size={16} />
            });
        }
        const highProb = filteredFlights.find(f => f.status === 'Scheduled' && Math.random() > 0.8);
        if (highProb) {
            insights.push({
                title: 'Maintenance Insight',
                content: `Predictive AI suggests aircraft ${highProb.aircraft} (Flight ${highProb.flight_no}) requires pre-flight hydraulic check.`,
                type: 'info',
                icon: <Sparkles size={16} />
            });
        }
        return insights;
    }, [stats, filteredFlights]);

    // Handlers
    const handleAdd = () => {
        setModalType('add');
        setFormData({
            flight_no: '', airline: '', aircraft: '', pilot: '', route: '',
            departure_time: '', arrival_time: '', estimated_departure_time: '',
            estimated_arrival_time: '', terminal: '', gate: '',
            status: 'Scheduled', delay_reason: '', crew_count: 0
        });
        setShowModal(true);
    };

    const handleEdit = (flight) => {
        setModalType('edit');
        setFormData({
            ...flight,
            departure_time: flight.departure_time ? new Date(flight.departure_time).toISOString().slice(0, 16) : '',
            arrival_time: flight.arrival_time ? new Date(flight.arrival_time).toISOString().slice(0, 16) : '',
            estimated_departure_time: flight.estimated_departure_time ? new Date(flight.estimated_departure_time).toISOString().slice(0, 16) : '',
            estimated_arrival_time: flight.estimated_arrival_time ? new Date(flight.estimated_arrival_time).toISOString().slice(0, 16) : '',
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            if (modalType === 'add') {
                await axios.post('http://localhost:5000/api/flights', formData);
                success('Flight added successfully');
            } else {
                await axios.put(`http://localhost:5000/api/flights/${formData.id}`, formData);
                success('Flight updated successfully');
            }
            setShowModal(false);
            // fetchData(); // Prevent full state reset
        } catch (err) {
            error(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = (id) => {
        setConfirmModal({ isOpen: true, id, type: 'single' });
    };

    const confirmDelete = async () => {
        try {
            if (confirmModal.type === 'bulk') {
                await Promise.all(selectedRows.map(id => axios.delete(`http://localhost:5000/api/flights/${id}`)));
                success('Selected flights deleted');
                setSelectedRows([]);
            } else {
                await axios.delete(`http://localhost:5000/api/flights/${confirmModal.id}`);
                success('Flight deleted');
            }
            fetchData();
        } catch (err) {
            error('Delete operation failed');
        }
        setConfirmModal({ isOpen: false, id: null });
    };

    const toggleRow = (id) => {
        setSelectedRows(prev =>
            prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (selectedRows.length === paginatedFlights.length) {
            setSelectedRows([]);
        } else {
            setSelectedRows(paginatedFlights.map(f => f.id));
        }
    };

    const handleBulkDelete = () => {
        setConfirmModal({ isOpen: true, type: 'bulk' });
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'On Time': return <CheckCircle size={14} />;
            case 'Delayed': return <AlertTriangle size={14} />;
            case 'Boarding': return <Clock size={14} />;
            case 'Cancelled': return <XCircle size={14} />;
            case 'In Flight': return <Plane size={14} />;
            default: return <Activity size={14} />;
        }
    };

    const formatTime = (isoString) => {
        if (!isoString) return '--:--';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Render Helpers
    const KPISection = () => (
        <div className="kpi-grid">
            <div className="kpi-card">
                <div className="kpi-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}><ArrowDownRight size={24} /></div>
                <div className="kpi-info">
                    <h3>Arrivals Today</h3>
                    <p className="value">{stats.arrivals_today || 0}</p>
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}><ArrowUpRight size={24} /></div>
                <div className="kpi-info">
                    <h3>Departures Today</h3>
                    <p className="value">{stats.departures_today || 0}</p>
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-icon" style={{ background: '#fef2f2', color: '#b91c1c' }}><Clock size={24} /></div>
                <div className="kpi-info">
                    <h3>Avg. Delay</h3>
                    <p className="value">{Math.round(stats.avg_delay || 0)} min</p>
                </div>
            </div>
            <div className="kpi-card">
                <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#047857' }}><Bell size={24} /></div>
                <div className="kpi-info">
                    <h3>Critical Alerts</h3>
                    <p className="value">{stats.critical_alerts || 0}</p>
                </div>
            </div>
        </div>
    );

    const AIInsightsPanel = () => (
        <AnimatePresence>
            {aiInsights.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="ai-insights-panel"
                >
                    <div className="ai-header">
                        <Sparkles size={20} color="#60a5fa" />
                        <h2>AI Operational Insights</h2>
                    </div>
                    <div className="ai-grid">
                        {aiInsights.map((insight, idx) => (
                            <div key={idx} className="ai-item">
                                <h4>{insight.icon} {insight.title}</h4>
                                <div className="ai-content">{insight.content}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <div className="dashboard-container">
            {/* Header */}
            <header className="dashboard-header">
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Flight Operations</h1>
                    <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Real-time management and predictive analysis</p>
                </div>
                <div className="sync-status">
                    <div className={`sync-indicator ${connected ? 'connected' : ''}`} />
                    <span>{connected ? 'Live Sync Active' : 'Connecting...'}</span>
                    <span style={{ margin: '0 0.5rem', color: '#e2e8f0' }}>|</span>
                    <span>Last Updated: {lastUpdated}</span>
                </div>
            </header>

            <KPISection />
            <AIInsightsPanel />

            {/* Controls */}
            <section className="controls-section">
                <div className="search-filter-box">
                    <div className="search-input-wrapper">
                        <Search className="search-icon" size={18} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search by flight, route or airline..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="On Time">On Time</option>
                        <option value="Delayed">Delayed</option>
                        <option value="Boarding">Boarding</option>
                        <option value="In Flight">In Flight</option>
                        <option value="Arrived">Arrived</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                    <select
                        className="filter-select"
                        value={airlineFilter}
                        onChange={(e) => setAirlineFilter(e.target.value)}
                    >
                        {airlines.map(a => <option key={a} value={a}>{a === 'All' ? 'All Airlines' : a}</option>)}
                    </select>
                </div>
                <div className="action-buttons">
                    <button className="btn-icon" onClick={fetchData} title="Refresh Data"><RefreshCw size={18} /></button>
                    <button className="btn-icon" title="Export CSV"><Download size={18} /></button>
                    {canCreate && (
                        <button
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.625rem 1.25rem', borderRadius: '0.5rem' }}
                            onClick={handleAdd}
                        >
                            <Plus size={18} /> Add Flight
                        </button>
                    )}
                </div>
            </section>

            {/* Table */}
            <div className="table-container">
                <table className="flights-table">
                    <thead>
                        <tr>
                            <th style={{ width: '40px' }}>
                                <button onClick={toggleAll} className="btn-icon" style={{ border: 'none', background: 'transparent' }}>
                                    {selectedRows.length === paginatedFlights.length && paginatedFlights.length > 0 ? <CheckSquare size={18} color="#3b82f6" /> : <Square size={18} />}
                                </button>
                            </th>
                            <th onClick={() => setSortBy('flight_no')} style={{ cursor: 'pointer' }}>Flight No.</th>
                            <th onClick={() => setSortBy('airline')} style={{ cursor: 'pointer' }}>Airline</th>
                            <th onClick={() => setSortBy('route')} style={{ cursor: 'pointer' }}>Route</th>
                            <th onClick={() => setSortBy('departure_time')} style={{ cursor: 'pointer' }}>Scheduled Time</th>
                            <th onClick={() => setSortBy('estimated_departure_time')} style={{ cursor: 'pointer' }}>Estimated Time</th>
                            <th onClick={() => setSortBy('gate')} style={{ cursor: 'pointer' }}>Gate</th>
                            <th onClick={() => setSortBy('status')} style={{ cursor: 'pointer' }}>Status</th>
                            <th>Delay Reason</th>
                            <th>Aircraft</th>
                            <th>Last Updated</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <AnimatePresence>
                            {paginatedFlights.map(flight => (
                                <motion.tr
                                    key={flight.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <td>
                                        <button onClick={() => toggleRow(flight.id)} className="btn-icon" style={{ border: 'none', background: 'transparent' }}>
                                            {selectedRows.includes(flight.id) ? <CheckSquare size={18} color="#3b82f6" /> : <Square size={18} />}
                                        </button>
                                    </td>
                                    <td>
                                        <div className="flight-cell">
                                            <span className="flight-no">{flight.flight_no}</span>
                                            <span className="airline-name">{flight.pilot} (Pilot)</span>
                                        </div>
                                    </td>
                                    <td>{flight.airline || 'N/A'}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontWeight: 600 }}>{flight.route?.split('→')[0]}</span>
                                            <ArrowRight size={12} color="#94a3b8" />
                                            <span style={{ fontWeight: 600 }}>{flight.route?.split('→')[1]}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 600 }}>{formatTime(flight.departure_time)}</span>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(flight.departure_time).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{
                                                fontWeight: 600,
                                                color: flight.estimated_departure_time !== flight.departure_time ? '#ef4444' : 'inherit'
                                            }}>
                                                {formatTime(flight.estimated_departure_time)}
                                            </span>
                                            {flight.estimated_departure_time !== flight.departure_time && (
                                                <span style={{ fontSize: '0.7rem', color: '#ef4444' }}>Delayed</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ padding: '0.25rem 0.5rem', background: '#f1f5f9', borderRadius: '4px', fontWeight: 700, color: '#0f172a' }}>
                                            {flight.gate || '--'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge status-${flight.status?.toLowerCase().replace(' ', '-')}`}>
                                            {getStatusIcon(flight.status)}
                                            {flight.status}
                                        </span>
                                    </td>
                                    <td style={{ maxWidth: '150px' }}>
                                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{flight.delay_reason || '-'}</span>
                                    </td>
                                    <td>{flight.aircraft}</td>
                                    <td>{new Date(flight.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                                    <td>
                                        <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                                            {canUpdate && <button className="btn-icon" onClick={() => handleEdit(flight)} title="Edit"><Edit2 size={16} /></button>}
                                            {canDelete && <button className="btn-icon delete" onClick={() => handleDelete(flight.id)} title="Delete"><Trash2 size={16} /></button>}
                                            <button className="btn-icon" title="View Details"><MoreHorizontal size={16} /></button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>

                {filteredFlights.length === 0 && (
                    <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                        <Plane size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                        <p>No flights found matching your criteria</p>
                    </div>
                )}

                {/* Pagination Footer */}
                <div className="pagination">
                    <span className="page-info">
                        Showing <b>{(currentPage - 1) * itemsPerPage + 1}</b> to <b>{Math.min(currentPage * itemsPerPage, filteredFlights.length)}</b> of <b>{filteredFlights.length}</b> flights
                    </span>
                    <div className="page-controls">
                        <button
                            className="btn-icon"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => prev - 1)}
                        ><ChevronLeft size={18} /></button>
                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                className="btn-icon"
                                style={{
                                    background: currentPage === i + 1 ? '#3b82f6' : 'white',
                                    color: currentPage === i + 1 ? 'white' : '#64748b',
                                    fontWeight: 600,
                                    width: '36px'
                                }}
                                onClick={() => setCurrentPage(i + 1)}
                            >{i + 1}</button>
                        ))}
                        <button
                            className="btn-icon"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => prev + 1)}
                        ><ChevronRight size={18} /></button>
                    </div>
                </div>
            </div>

            {/* Bulk Action Bar */}
            <AnimatePresence>
                {selectedRows.length > 0 && (
                    <motion.div
                        initial={{ y: 100, x: '-50%', opacity: 0 }}
                        animate={{ y: 0, x: '-50%', opacity: 1 }}
                        exit={{ y: 100, x: '-50%', opacity: 0 }}
                        className="bulk-actions-bar"
                    >
                        <div className="bulk-count">{selectedRows.length} flights selected</div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.2)' }} onClick={() => setSelectedRows([])}>Clear</button>
                            {canUpdate && <button className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.2)' }}><Edit2 size={16} /> Update Status</button>}
                            {canDelete && <button className="btn btn-danger" onClick={handleBulkDelete}><Trash size={16} /> Remove Selected</button>}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modals */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={modalType === 'add' ? 'Add New Flight' : 'Edit Flight Record'}
                footer={
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', padding: '1rem' }}>
                        <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave}>{modalType === 'add' ? 'Create Flight' : 'Save Changes'}</button>
                    </div>
                }
            >
                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group">
                        <label>Flight Number</label>
                        <input type="text" className="form-input" value={formData.flight_no} onChange={e => setFormData({ ...formData, flight_no: e.target.value })} placeholder="e.g. BA-123" />
                    </div>
                    <div className="form-group">
                        <label>Airline</label>
                        <input type="text" className="form-input" value={formData.airline} onChange={e => setFormData({ ...formData, airline: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Route (From → To)</label>
                        <input type="text" className="form-input" value={formData.route} onChange={e => setFormData({ ...formData, route: e.target.value })} placeholder="LHR → JFK" />
                    </div>
                    <div className="form-group">
                        <label>Aircraft ID</label>
                        <input type="text" className="form-input" value={formData.aircraft} onChange={e => setFormData({ ...formData, aircraft: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Scheduled Departure</label>
                        <input type="datetime-local" className="form-input" value={formData.departure_time} onChange={e => setFormData({ ...formData, departure_time: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Estimated Departure</label>
                        <input type="datetime-local" className="form-input" value={formData.estimated_departure_time} onChange={e => setFormData({ ...formData, estimated_departure_time: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select className="form-select" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                            <option value="Scheduled">Scheduled</option>
                            <option value="On Time">On Time</option>
                            <option value="Delayed">Delayed</option>
                            <option value="Boarding">Boarding</option>
                            <option value="In Flight">In Flight</option>
                            <option value="Arrived">Arrived</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Gate</label>
                        <input type="text" className="form-input" value={formData.gate} onChange={e => setFormData({ ...formData, gate: e.target.value })} />
                    </div>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label>Delay Reason (if any)</label>
                        <textarea className="form-input" value={formData.delay_reason} onChange={e => setFormData({ ...formData, delay_reason: e.target.value })} style={{ minHeight: '80px' }} />
                    </div>
                </div>
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={confirmDelete}
                title={confirmModal.type === 'bulk' ? 'Delete Multiple Flights' : 'Delete Flight Record'}
                message={confirmModal.type === 'bulk' ? `Are you sure you want to delete ${selectedRows.length} selected flights? This action cannot be undone.` : 'Are you sure you want to delete this flight record?'}
                type="danger"
            />
        </div>
    );
};

export default FlightStatusDashboard;
