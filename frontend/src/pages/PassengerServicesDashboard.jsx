import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    User, Briefcase, Coffee, Ticket, Star, Search, Filter,
    Download, MoreHorizontal, CheckCircle, AlertCircle, Plus, Edit2, Trash2, MapPin,
    AlertTriangle, ShieldCheck, Zap, Navigation, Users, CreditCard, Activity, Luggage, PenTool
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import ConfirmationModal from '../components/ConfirmationModal';
import './PassengerServicesDashboard.css';

// Reusable Passenger Metadata Display
const MetaInfo = ({ primary, secondary, icon: Icon }) => (
    <div className="ps-meta">
        <span className="ps-meta-primary" style={{ fontWeight: 800 }}>
            {Icon && <Icon size={14} style={{ marginRight: '6px', opacity: 0.5 }} />}
            {primary}
        </span>
        <span className="ps-meta-secondary" style={{ color: '#64748b', fontSize: '0.75rem' }}>{secondary}</span>
    </div>
);

const sanitizeData = (data) => {
    const sanitized = {};
    if (!data) return sanitized;
    Object.keys(data).forEach(key => {
        sanitized[key] = data[key] === null ? '' : data[key];
    });
    return sanitized;
};

const PassengerServiceEditForm = ({ type, initialData, onSave, onCancel }) => {
    const [formData, setFormData] = useState(sanitizeData(initialData));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const renderFields = () => {
        if (type === 'passengers') {
            return (
                <div className="infra-form-grid">
                    <div className="form-group">
                        <label>Full Name</label>
                        <input name="name" value={formData.name || ''} onChange={handleChange} placeholder="e.g. John Doe" />
                    </div>
                    <div className="form-group">
                        <label>Age</label>
                        <input name="age" type="number" value={formData.age || ''} onChange={handleChange} placeholder="Years" />
                    </div>
                    <div className="form-group">
                        <label>Passport No</label>
                        <input name="passport_no" value={formData.passport_no || ''} onChange={handleChange} placeholder="A1234567" />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select name="status" value={formData.status || 'Active'} onChange={handleChange}>
                            <option value="Active">Active</option>
                            <option value="Checked In">Checked In</option>
                            <option value="Boarded">Boarded</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input name="email" value={formData.email || ''} onChange={handleChange} placeholder="john@example.com" />
                    </div>
                    <div className="form-group">
                        <label>Phone</label>
                        <input name="phone" value={formData.phone || ''} onChange={handleChange} placeholder="+1..." />
                    </div>
                </div>
            );
        }

        if (type === 'baggage') {
            return (
                <div className="infra-form-grid">
                    <div className="form-group">
                        <label>Passenger ID</label>
                        <input name="passenger_id" type="number" value={formData.passenger_id || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Weight (kg)</label>
                        <input name="weight" type="number" value={formData.weight || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select name="status" value={formData.status || 'Checked In'} onChange={handleChange}>
                            <option value="Checked In">Checked In</option>
                            <option value="Loaded">Loaded</option>
                            <option value="Claimed">Claimed</option>
                            <option value="Lost">Lost</option>
                        </select>
                    </div>
                </div>
            );
        }

        if (type === 'tickets') {
            return (
                <div className="infra-form-grid">
                    <div className="form-group">
                        <label>Passenger ID</label>
                        <input name="passenger_id" type="number" value={formData.passenger_id || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Flight ID</label>
                        <input name="flight_id" type="number" value={formData.flight_id || ''} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label>Class</label>
                        <select name="class" value={formData.class || 'Economy'} onChange={handleChange}>
                            <option value="Economy">Economy</option>
                            <option value="Business">Business</option>
                            <option value="First">First</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Seat</label>
                        <input name="seat_number" value={formData.seat_number || ''} onChange={handleChange} placeholder="e.g. 12A" />
                    </div>
                </div>
            );
        }

        return <p>Generic form for {type}</p>;
    };

    return (
        <form id="psForm" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
            {renderFields()}
        </form>
    );
};

const PassengerServicesDashboard = ({ initialTab = 'passengers' }) => {
    const [activeTab, setActiveTab] = useState(initialTab);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, section: null });
    const [searchTerm, setSearchTerm] = useState('');
    const { subscribe, emit, connected } = useSocket();
    const { success, error: notifyError } = useNotification();
    const { user } = useAuth();

    const [passengers, setPassengers] = useState([]);
    const [baggage, setBaggage] = useState([]);
    const [tickets, setTickets] = useState([]);
    const [lounge, setLounge] = useState([]);
    const [loungeReservations, setLoungeReservations] = useState([]);
    const [loungeErrors, setLoungeErrors] = useState({}); // { loungeId: 'Error message' }

    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        console.log('Passenger Dashboard Mounted | confirmModal state:', !!confirmModal);
    }, []);

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        emit('request_resources', { resourceType: 'passengers' });
        emit('request_resources', { resourceType: 'baggage' });
        emit('request_resources', { resourceType: 'tickets' });
        emit('request_resources', { resourceType: 'lounge' });

        // Fetch reservations via API since it's a new table
        axios.get('http://localhost:5000/api/lounge/reservations')
            .then(res => setLoungeReservations(res.data))
            .catch(err => console.error('Error fetching reservations', err));
    }, [emit, connected]);

    useEffect(() => {
        if (connected) fetchData();
    }, [connected, fetchData]);

    useEffect(() => {
        const cleanup = [
            subscribe('resource_data', ({ resourceType, data }) => {
                const setters = { passengers: setPassengers, baggage: setBaggage, tickets: setTickets, lounge: setLounge };
                if (setters[resourceType]) setters[resourceType](data || []);
            }),
            subscribe('resource_updated_passengers', fetchData),
            subscribe('resource_created_passengers', fetchData),
            subscribe('resource_deleted_passengers', fetchData),
            subscribe('resource_updated_baggage', fetchData),
            subscribe('resource_created_baggage', fetchData),
            subscribe('resource_deleted_baggage', fetchData),
            subscribe('resource_updated_tickets', fetchData),
            subscribe('resource_created_tickets', fetchData),
            subscribe('resource_deleted_tickets', fetchData),
            subscribe('resource_updated_lounge', (update) => {
                if (update && update.id) {
                    setLounge(prev => prev.map(l => l.id === update.id ? {
                        ...l,
                        current_occupancy: update.current_occupancy !== undefined ? update.current_occupancy : l.current_occupancy
                    } : l));
                    // Also refresh reservations when a lounge is updated (likely a new booking)
                    axios.get('http://localhost:5000/api/lounge/reservations')
                        .then(res => setLoungeReservations(res.data));
                } else {
                    fetchData();
                }
            }),
            subscribe('lounge_confirmed', () => {
                fetchData(); // Full refresh on confirmation
            }),
            subscribe('resource_error_lounge', ({ id, message }) => {
                notifyError(message);
                if (id) {
                    setLoungeErrors(prev => ({ ...prev, [id]: message }));
                    setTimeout(() => {
                        setLoungeErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors[id];
                            return newErrors;
                        });
                    }, 5000);
                }
            })
        ];
        return () => cleanup.forEach(c => c && c());
    }, [subscribe, fetchData]);

    const handleAdd = () => {
        setFormData({});
        setEditItem(null);
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setFormData(item);
        setEditItem(item);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({ isOpen: true, id, section: activeTab });
    };

    const handleConfirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/resources/${confirmModal.section}/${confirmModal.id}`);
            success(`${activeTab} entry removed.`);
            fetchData();
        } catch (e) {
            notifyError('Failed to remove entry.');
        } finally {
            setConfirmModal({ isOpen: false, id: null, section: null });
        }
    };

    const handleSave = async (data) => {
        try {
            if (editItem) {
                await axios.put(`http://localhost:5000/api/resources/${activeTab}/${editItem.id}`, data);
                success('Entry updated successfully.');
            } else {
                await axios.post(`http://localhost:5000/api/resources/${activeTab}`, data);
                success('New entry created.');
            }
            setShowModal(false);
            fetchData();
        } catch (e) {
            notifyError('Failed to save entry.');
        }
    };

    // Derived Stats for KPIs
    const stats = {
        totalPax: passengers.length,
        checkedIn: passengers.filter(p => p.status === 'Checked In').length,
        onBoard: passengers.filter(p => p.status === 'Boarded').length,
        totalBags: baggage.length,
        loungeOccupancy: lounge.reduce((acc, curr) => acc + (curr.current_occupancy || 0), 0)
    };

    const getStatusBadge = (status) => {
        const styles = {
            'Boarded': 'ps-badge-success',
            'Checked In': 'ps-badge-info',
            'Active': 'ps-badge-warning',
            'Pending': 'ps-badge-warning',
            'Confirmed': 'ps-badge-success',
            'Loaded': 'ps-badge-success',
            'Lost': 'ps-badge-danger',
        };
        return `ps-badge ${styles[status] || 'ps-badge-info'}`;
    };

    return (
        <div className="premium-ps-dashboard">
            <header className="ps-header-section">
                <div className="ps-title-wrap">
                    <h1>Passenger Command</h1>
                    <p>Orchestrating guest experience and terminal service efficiency</p>
                </div>
                <div className="ps-tab-switcher">
                    {[
                        { id: 'passengers', icon: User, label: 'Passengers' },
                        { id: 'baggage', icon: Luggage, label: 'Baggage' },
                        { id: 'tickets', icon: CreditCard, label: 'Reservations' },
                        { id: 'lounge', icon: Coffee, label: 'Lounges' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            className={`ps-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <tab.icon size={18} /> {tab.label}
                        </button>
                    ))}
                </div>
            </header>

            <div className="ps-kpi-grid">
                <div className="ps-kpi-card">
                    <div className="ps-kpi-icon" style={{ background: '#eff6ff', color: '#1d4ed8' }}><Users size={24} /></div>
                    <div className="ps-kpi-info"><h3>Total Manifest</h3><p className="val">{stats.totalPax}</p></div>
                </div>
                <div className="ps-kpi-card">
                    <div className="ps-kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><CheckCircle size={24} /></div>
                    <div className="ps-kpi-info"><h3>Ready for Boarding</h3><p className="val">{stats.checkedIn}</p></div>
                </div>
                <div className="ps-kpi-card">
                    <div className="ps-kpi-icon" style={{ background: '#f8fafc', color: '#6366f1' }}><Luggage size={24} /></div>
                    <div className="ps-kpi-info"><h3>Baggage Load</h3><p className="val">{stats.totalBags}</p></div>
                </div>
                <div className="ps-kpi-card">
                    <div className="ps-kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><Coffee size={24} /></div>
                    <div className="ps-kpi-info"><h3>Lounge Utilization</h3><p className="val">{stats.loungeOccupancy}</p></div>
                </div>
            </div>

            <div className="ps-table-container">
                <div className="ps-table-header">
                    <div className="ps-search">
                        <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                        <input
                            placeholder={`Search ${activeTab}...`}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-outline" style={{ borderRadius: '0.75rem' }} onClick={handleAdd}><Plus size={18} /> Add Entry</button>
                        <button className="btn btn-primary" style={{ borderRadius: '0.75rem' }} onClick={() => fetchData()}><Zap size={18} /> Pulse Refresh</button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <table className="ps-premium-table">
                            {activeTab === 'passengers' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Passenger Identity</th>
                                            <th>Mission Routing</th>
                                            <th>Status</th>
                                            <th>Boarding Readiness</th>
                                            <th style={{ textAlign: 'right' }}>Management</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {passengers.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                                            <tr key={p.id}>
                                                <td><MetaInfo primary={p.name} secondary={`${p.age || '--'}Y • ${p.passport_no || 'No Passport'} • ID: PAX-${p.id}`} icon={User} /></td>
                                                <td><MetaInfo primary={p.flight || 'TBD'} secondary={`${p.class || '---'} • Seat ${p.seat || '---'}`} icon={Navigation} /></td>
                                                <td><span className={getStatusBadge(p.status)}>{p.status}</span></td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ width: '40px', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                                                            <div style={{ width: p.status === 'Boarded' ? '100%' : (p.status === 'Checked In' ? '60%' : '10%'), height: '100%', background: p.status === 'Boarded' ? '#22c55e' : '#fbbf24' }}></div>
                                                        </div>
                                                        <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{p.status}</span>
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button className="btn-icon-premium" style={{ color: '#3b82f6' }} onClick={() => handleEdit(p)}><Edit2 size={16} /></button>
                                                        <button className="btn-icon-premium" style={{ color: '#ef4444' }} onClick={() => handleDelete(p.id)}><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'baggage' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Owner / Manifest</th>
                                            <th>Tracking ID</th>
                                            <th>Weight / Specs</th>
                                            <th>Location Status</th>
                                            <th style={{ textAlign: 'right' }}>Management</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {baggage.filter(b => (b.passenger_name || '').toLowerCase().includes(searchTerm.toLowerCase())).map(b => (
                                            <tr key={b.id}>
                                                <td><MetaInfo primary={b.passenger_name || `Pax ID: ${b.passenger_id}`} secondary={`Flight ${b.flight_number || '---'}`} icon={User} /></td>
                                                <td><span className="ps-badge ps-badge-info" style={{ fontFamily: 'monospace' }}>TAG-{b.id}</span></td>
                                                <td><MetaInfo primary={`${b.weight} kg`} secondary={b.type || 'Standard'} icon={Luggage} /></td>
                                                <td><span className={getStatusBadge(b.status)}>{b.status}</span></td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button className="btn-icon-premium" style={{ color: '#3b82f6' }} onClick={() => handleEdit(b)}><Edit2 size={16} /></button>
                                                        <button className="btn-icon-premium" style={{ color: '#ef4444' }} onClick={() => handleDelete(b.id)}><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}

                            {activeTab === 'tickets' && (
                                <>
                                    <thead>
                                        <tr>
                                            <th>Ref Number</th>
                                            <th>Passenger</th>
                                            <th>Route Detail</th>
                                            <th>Financial Status</th>
                                            <th style={{ textAlign: 'right' }}>Management</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tickets.filter(t => (t.pax || '').toLowerCase().includes(searchTerm.toLowerCase())).map(t => (
                                            <tr key={t.id}>
                                                <td><span style={{ fontWeight: 800, color: '#3b82f6' }}>{t.id.toString().padStart(6, '0')}</span></td>
                                                <td><MetaInfo primary={t.pax || `Pax ID: ${t.passenger_id}`} secondary={t.class || "Economy Class"} /></td>
                                                <td><MetaInfo primary={t.flight || "Flight ---"} secondary={`Seat ${t.seat_number || '---'}`} /></td>
                                                <td><span className={getStatusBadge(t.payment || 'Confirmed')}>{t.payment || 'Confirmed'}</span></td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button className="btn-icon-premium" style={{ color: '#3b82f6' }} onClick={() => handleEdit(t)}><Edit2 size={16} /></button>
                                                        <button className="btn-icon-premium" style={{ color: '#ef4444' }} onClick={() => handleDelete(t.id)}><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}
                        </table>
                    </motion.div>
                </AnimatePresence>

                {activeTab === 'lounge' && (
                    <div style={{ padding: '1.5rem' }}>
                        <div className="ps-lounge-grid">
                            {lounge.map(l => (
                                <div key={l.id} className={`ps-lounge-card ${loungeErrors[l.id] ? 'ps-lounge-card-error' : ''}`}>
                                    <div className="ps-lounge-banner"></div>
                                    <div className="ps-lounge-content">
                                        <div className="ps-lounge-avatar"><Coffee size={32} /></div>
                                        <h3 style={{ margin: 0, fontWeight: 800 }}>{l.name} {loungeErrors[l.id] && <AlertCircle size={16} color="#ef4444" style={{ marginLeft: '8px' }} />}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>
                                            <MapPin size={14} /> {l.terminal} • {l.gates}
                                        </div>

                                        {loungeErrors[l.id] && (
                                            <div className="ps-lounge-error-msg" style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, marginTop: '8px' }}>
                                                {loungeErrors[l.id]}
                                            </div>
                                        )}

                                        <div className="ps-occupancy-bar">
                                            <div className="ps-occupancy-fill" style={{ width: `${((l.current_occupancy || 0) / l.capacity) * 100}%`, background: (l.current_occupancy || 0) / l.capacity > 0.8 || loungeErrors[l.id] ? '#ef4444' : '#3b82f6' }}></div>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700 }}>
                                            <span>Current Occupancy</span>
                                            <span style={{ color: (l.current_occupancy || 0) >= l.capacity ? '#ef4444' : 'inherit' }}>{l.current_occupancy || 0} / {l.capacity} PAX</span>
                                        </div>

                                        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}><Users size={14} /> Guests</button>
                                            <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }} onClick={() => handleEdit(l)}><Edit2 size={14} /> {(l.current_occupancy || 0) >= l.capacity ? 'Manage Capacity' : 'Manage'}</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Lounge Reservations Section */}
                        <div style={{ marginTop: '3rem' }}>
                            <div className="ps-section-header" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ background: '#eff6ff', color: '#3b82f6', padding: '8px', borderRadius: '8px' }}><Star size={20} /></div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Live Reservations</h2>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Newly confirmed lounge access bookings from Smart Assistant</p>
                                </div>
                            </div>

                            <table className="ps-premium-table">
                                <thead>
                                    <tr>
                                        <th>Ref Code</th>
                                        <th>Guest</th>
                                        <th>Lounge</th>
                                        <th>Schedule</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loungeReservations.map(res => (
                                        <tr key={res.id}>
                                            <td><span style={{ fontWeight: 800, color: '#3b82f6' }}>{res.booking_reference}</span></td>
                                            <td><MetaInfo primary={res.username || 'System User'} secondary={`${res.passengers} Guest(s)`} icon={User} /></td>
                                            <td><MetaInfo primary={res.lounge_name} secondary={`Terminal ${res.terminal || '---'}`} icon={Coffee} /></td>
                                            <td><MetaInfo primary={new Date(res.booking_date).toLocaleDateString()} secondary={res.booking_time} icon={Activity} /></td>
                                            <td><span className={getStatusBadge('Confirmed')}>Confirmed</span></td>
                                        </tr>
                                    ))}
                                    {loungeReservations.length === 0 && (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                                                <Coffee size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                                                <p>No active reservations yet. Book via Smart Assistant to see them here.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editItem ? `Calibrate ${activeTab.toUpperCase()} Entry` : `Deploy New ${activeTab.toUpperCase()} Entry`}
                footer={(
                    <div className="ps-modal-footer">
                        <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" form="psForm" className="btn btn-primary">Authorize Entry</button>
                    </div>
                )}
            >
                <PassengerServiceEditForm
                    type={activeTab}
                    initialData={formData}
                    onSave={handleSave}
                    onCancel={() => setShowModal(false)}
                />
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={`Confirm Decommission`}
                message={`Are you sure you want to remove this ${activeTab} entry? This action is permanent and will be logged.`}
                type="danger"
                onConfirm={handleConfirmDelete}
            />
        </div>
    );
};

export default PassengerServicesDashboard;
