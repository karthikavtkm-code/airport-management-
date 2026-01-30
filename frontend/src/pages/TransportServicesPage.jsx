import React, { useState, useEffect, useCallback } from 'react';
import {
    Bus, Car, Train, MapPin, Clock, DollarSign, Navigation,
    Phone, Info, Wifi, Accessibility, AlertCircle, CheckCircle, XCircle,
    ChevronRight, Star, Zap, Users, ArrowRight, Map as MapIcon, User, Calendar, Edit2, Trash2, Plus
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import './TransportServicesPage.css';

const sanitizeData = (data) => {
    const sanitized = {};
    if (!data) return sanitized;
    Object.keys(data).forEach(key => {
        sanitized[key] = data[key] === null ? '' : data[key];
    });
    return sanitized;
};

// Dummy data removed to rely on live API data

const TransferManifestForm = ({ initialData, onSave }) => {
    const [localData, setLocalData] = useState(sanitizeData(initialData));

    const handleChange = (e) => {
        setLocalData({ ...localData, [e.target.name]: e.target.value });
    };

    return (
        <form id="manifestForm" onSubmit={(e) => { e.preventDefault(); onSave(localData); }}>
            <div className="infra-form-grid">
                <div className="form-group">
                    <label>Passenger Name</label>
                    <input name="passenger_name" value={localData.passenger_name || ''} onChange={handleChange} required placeholder="Passenger Full Name" />
                </div>
                <div className="form-group">
                    <label>Reference ID</label>
                    <input name="booking_reference" value={localData.booking_reference || ''} onChange={handleChange} placeholder="Auto-generated if empty" />
                </div>
                <div className="form-group">
                    <label>Destination</label>
                    <input name="destination" value={localData.destination || ''} onChange={handleChange} required placeholder="Drop-off location" />
                </div>
                <div className="form-group">
                    <label>Service Type</label>
                    <select name="special_requests" value={localData.special_requests || 'Standard'} onChange={handleChange}>
                        <option>Standard</option>
                        <option>VIP</option>
                        <option>Wheelchair</option>
                        <option>Large Luggage</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Schedule Time</label>
                    <input type="time" name="booking_time" value={localData.booking_time || ''} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={localData.status || 'Pending'} onChange={handleChange}>
                        <option>Pending</option>
                        <option>Confirmed</option>
                        <option>In Transit</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                    </select>
                </div>
            </div>
        </form>
    );
};

const TransportServiceEditForm = ({ initialData, onSave }) => {
    const [formData, setFormData] = useState(sanitizeData(initialData));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <form id="transportForm" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
            <div className="infra-form-grid">
                <div className="form-group">
                    <label>Service Name</label>
                    <input name="name" value={formData.name || ''} onChange={handleChange} placeholder="e.g. Airport Express" required />
                </div>
                <div className="form-group">
                    <label>Transport Type</label>
                    <select name="type" value={formData.type || 'Bus'} onChange={handleChange}>
                        <option value="Bus">Bus</option>
                        <option value="Car">Taxi / Car</option>
                        <option value="Train">Train / Metro</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status || 'Available'} onChange={handleChange}>
                        <option value="Available">Available</option>
                        <option value="Delayed">Delayed</option>
                        <option value="Out of Service">Out of Service</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Availability / Frequency</label>
                    <input name="availability" value={formData.availability || ''} onChange={handleChange} placeholder="e.g. Every 15 mins" />
                </div>
                <div className="form-group">
                    <label>Price Range</label>
                    <input name="price_range" value={formData.price_range || ''} onChange={handleChange} placeholder="e.g. $10 - $20" />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Description</label>
                    <input name="description" value={formData.description || ''} onChange={handleChange} placeholder="Short service description" />
                </div>
            </div>
        </form>
    );
};

const TransportServicesPage = () => {
    const [selectedTransport, setSelectedTransport] = useState(null);
    const [currentTerminal, setCurrentTerminal] = useState('Terminal 1');
    const [transportOptions, setTransportOptions] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({});
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });

    // Manifest State
    // Manifest State - Unified with backend bookings
    const [showManifestModal, setShowManifestModal] = useState(false);
    const [editManifestItem, setEditManifestItem] = useState(null);
    const [manifestFormData, setManifestFormData] = useState({});

    const { subscribe } = useSocket();
    const { success: notifySuccess, error: notifyError } = useNotification();

    const fetchAll = useCallback(async () => {
        try {
            setLoading(true);
            const [resSvc, resBk] = await Promise.all([
                axios.get('http://localhost:5000/api/resources/transport-services'),
                axios.get('http://localhost:5000/api/bookings/type/transport')
            ]);

            const formatted = (resSvc.data || []).map(item => ({
                ...item,
                icon: item.type === 'Bus' ? Bus : (item.type === 'Train' ? Train : Car),
                features: typeof item.features === 'string' ? item.features.split(',') : (item.features || [])
            }));

            setTransportOptions(formatted);
            setBookings(resBk.data || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAll();
        const clean1 = subscribe('resource_updated_transport-services', fetchAll);
        const clean2 = subscribe('resource_created_transport-services', fetchAll);
        const clean3 = subscribe('resource_deleted_transport-services', fetchAll);
        const clean4 = subscribe('user_booking_update', fetchAll);
        const clean5 = subscribe('resource_deleted_chatbot-bookings', fetchAll);
        return () => {
            clean1 && clean1();
            clean2 && clean2();
            clean3 && clean3();
            clean4 && clean4();
            clean5 && clean5();
        };
    }, [subscribe, fetchAll]);

    const handleAdd = () => {
        setEditItem(null);
        setFormData({ type: 'Bus', status: 'Available' });
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setEditItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({ isOpen: true, id, isManifest: false });
    };

    const handleConfirmDelete = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/resources/transport-services/${confirmModal.id}`);
            notifySuccess('Transport service removed.');
            fetchAll();
        } catch (e) {
            notifyError('Failed to remove service.');
        } finally {
            setConfirmModal({ isOpen: false, id: null, isManifest: false });
        }
    };

    const handleSave = async (data) => {
        try {
            if (editItem) {
                await axios.put(`http://localhost:5000/api/resources/transport-services/${editItem.id}`, data);
                notifySuccess('Service updated successfully.');
            } else {
                await axios.post('http://localhost:5000/api/resources/transport-services', data);
                notifySuccess('New transport service deployed.');
            }
            setShowModal(false);
            fetchAll();
        } catch (e) {
            notifyError('Failed to save service.');
        }
    };

    // Manifest Handlers
    const handleAddManifest = () => {
        setEditManifestItem(null);
        setManifestFormData({ status: 'Pending', special_requests: 'Standard' });
        setShowManifestModal(true);
    };

    const handleEditManifest = (item) => {
        setEditManifestItem(item);
        setManifestFormData(item);
        setShowManifestModal(true);
    };

    const handleDeleteManifest = (id) => {
        setConfirmModal({ isOpen: true, id, isManifest: true });
    };

    const handleConfirmDeleteManifest = async () => {
        try {
            await axios.delete(`http://localhost:5000/api/resources/chatbot-bookings/${confirmModal.id}`);
            notifySuccess('Manifest entry removed.');
            fetchAll();
        } catch (e) {
            notifyError('Failed to remove entry.');
        } finally {
            setConfirmModal({ isOpen: false, id: null, isManifest: false });
        }
    };

    const handleSaveManifest = async (data) => {
        try {
            if (editManifestItem) {
                // For updates, we can use the universal API
                await axios.put(`http://localhost:5000/api/resources/chatbot-bookings/${editManifestItem.id}`, data);
                notifySuccess('Manifest updated.');
            } else {
                // For new manual entry, we can use the bookings API or universal
                // Let's use the bookings API to trigger server logic if needed
                await axios.post('http://localhost:5000/api/bookings', {
                    bookingType: 'transport',
                    transportType: data.special_requests || 'Standard',
                    destination: data.destination,
                    bookingTime: data.booking_time,
                    bookingDate: new Date().toISOString().split('T')[0], // Default to today
                    pickupLocation: 'Terminal 1', // Default
                    passengers: 1
                });
                notifySuccess('New transfer scheduled.');
            }
            setShowManifestModal(false);
            fetchAll();
        } catch (e) {
            notifyError('Failed to save manifest entry.');
        }
    };

    return (
        <div className="transport-services-page">
            <header className="transport-header">
                <div className="header-content">
                    <h1>Ground Logistics</h1>
                    <p>Coordinating terminal exit flows and intermodal connectivity</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-outline" style={{ borderRadius: '0.75rem' }} onClick={handleAdd}>
                        <Plus size={18} /> Add Entry
                    </button>
                    <div className="terminal-selector">
                        <MapPin size={18} color="#3b82f6" />
                        <select value={currentTerminal} onChange={e => setCurrentTerminal(e.target.value)} style={{ border: 'none', fontWeight: 700, outline: 'none' }}>
                            <option>Terminal 1 (International)</option>
                            <option>Terminal 2 (Domestic)</option>
                            <option>Cargo Hub Alpha</option>
                        </select>
                    </div>
                </div>
            </header>

            <div className="transport-stats">
                <div className="stat-card">
                    <div style={{ background: '#eff6ff', padding: '1rem', borderRadius: '1rem', color: '#3b82f6' }}><Zap size={24} /></div>
                    <div><div className="stat-value">{transportOptions.length}</div><div className="stat-label">Active Sectors</div></div>
                </div>
                <div className="stat-card">
                    <div style={{ background: '#ecfdf5', padding: '1rem', borderRadius: '1rem', color: '#10b981' }}><Clock size={24} /></div>
                    <div><div className="stat-value">4.2m</div><div className="stat-label">Average Dispatch</div></div>
                </div>
                <div className="stat-card">
                    <div style={{ background: '#fffbeb', padding: '1rem', borderRadius: '1rem', color: '#f59e0b' }}><Users size={24} /></div>
                    <div><div className="stat-value">{bookings.length}</div><div className="stat-label">Pending Transfers</div></div>
                </div>
            </div>

            <div className="transport-grid">
                {transportOptions.map(option => (
                    <motion.div
                        key={option.id}
                        className="transport-card"
                        whileHover={{ y: -5 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div className="icon-wrapper" style={{ background: `${option.color || '#3b82f6'}15`, color: option.color || '#3b82f6' }}>
                                <option.icon size={32} />
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <span className={`ps-badge ${option.status === 'Available' ? 'ps-badge-success' : 'ps-badge-warning'}`}>{option.status}</span>
                                <button className="btn-icon-premium" onClick={(e) => { e.stopPropagation(); handleEdit(option); }} style={{ color: '#3b82f6' }}><Edit2 size={16} /></button>
                                <button className="btn-icon-premium" onClick={(e) => { e.stopPropagation(); handleDelete(option.id); }} style={{ color: '#ef4444' }}><Trash2 size={16} /></button>
                            </div>
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontWeight: 800 }}>{option.name}</h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>{option.description}</p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14} /> {option.availability}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><DollarSign size={14} /> {option.price_range}</div>
                        </div>

                        <button className="view-details-btn" onClick={() => setSelectedTransport(option)}>
                            Sector Logistics <ArrowRight size={16} />
                        </button>
                    </motion.div>
                ))}
            </div>

            <div style={{ marginTop: '4rem' }}>
                <div style={{ background: 'white', borderRadius: '2rem', padding: '2rem', border: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Navigation size={24} color="#3b82f6" /> Active Transfer manifest
                        </h2>
                        <button className="btn btn-primary" onClick={handleAddManifest} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                            <Plus size={16} /> New Transfer
                        </button>
                    </div>
                    <table className="ps-premium-table">
                        <thead>
                            <tr>
                                <th>Reference</th>
                                <th>Passenger</th>
                                <th>Service Sector</th>
                                <th>Scheduled</th>
                                <th>Routing</th>
                                <th>State</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map(b => (
                                <tr key={b.id}>
                                    <td><span style={{ fontWeight: 800, color: '#3b82f6', fontFamily: 'monospace' }}>{b.booking_reference}</span></td>
                                    <td>
                                        <div style={{ fontWeight: 700 }}>{b.passenger_name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{b.passenger_email}</div>
                                    </td>
                                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Bus size={14} /> {b.special_requests || 'Standard'}</div></td>
                                    <td>{b.booking_time}</td>
                                    <td>{b.destination}</td>
                                    <td><span className={`ps-badge ps-badge-${b.status === 'confirmed' || b.status === 'Confirmed' ? 'success' : (b.status === 'pending' || b.status === 'Pending' ? 'warning' : 'info')}`}>{b.status}</span></td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button className="btn-icon-premium" onClick={() => handleEditManifest(b)} style={{ color: '#3b82f6' }}><Edit2 size={16} /></button>
                                            <button className="btn-icon-premium" onClick={() => handleDeleteManifest(b.id)} style={{ color: '#ef4444' }}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editItem ? 'Calibrate Service' : 'Deploy Transport Sector'}
                footer={(
                    <div className="ps-modal-footer">
                        <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button type="submit" form="transportForm" className="btn btn-primary">Authorize Sector</button>
                    </div>
                )}
            >
                <TransportServiceEditForm initialData={formData} onSave={handleSave} />
            </Modal>

            <Modal
                isOpen={showManifestModal}
                onClose={() => setShowManifestModal(false)}
                title={editManifestItem ? 'Update Transfer Manifest' : 'Schedule New Transfer'}
                footer={(
                    <div className="ps-modal-footer">
                        <button className="btn btn-outline" onClick={() => setShowManifestModal(false)}>Cancel</button>
                        <button type="submit" form="manifestForm" className="btn btn-primary">Confirm Transfer</button>
                    </div>
                )}
            >
                <TransferManifestForm initialData={manifestFormData} onSave={handleSaveManifest} />
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={confirmModal.isManifest ? "Cancel Transfer" : "Decommission Sector"}
                message={confirmModal.isManifest ? "Are you sure you want to remove this transfer from the active manifest?" : "Are you sure you want to remove this transport service? All active mission logs will be archived."}
                type="danger"
                onConfirm={confirmModal.isManifest ? handleConfirmDeleteManifest : handleConfirmDelete}
            />

            <Modal
                isOpen={!!selectedTransport}
                onClose={() => setSelectedTransport(null)}
                title={`Sector Logistics: ${selectedTransport?.name}`}
            >
                {selectedTransport && (
                    <div style={{ padding: '2rem' }}>
                        <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1.5rem', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: 800 }}>Service Specification</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, fontWeight: 700 }}>IDENTITY</div>
                                    <div style={{ fontWeight: 700 }}>{selectedTransport.type} Hub</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.5, fontWeight: 700 }}>LOGISTICS</div>
                                    <div style={{ fontWeight: 700 }}>{selectedTransport.availability}</div>
                                </div>
                            </div>
                        </div>
                        <p style={{ lineHeight: 1.6, color: '#475569' }}>{selectedTransport.description}</p>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                            {selectedTransport.features?.map((f, i) => (
                                <span key={i} style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 12px', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: 700 }}>{f}</span>
                            ))}
                        </div>
                        <button className="btn btn-primary" style={{ width: '100%', marginTop: '2rem' }} onClick={() => setSelectedTransport(null)}>Dismiss Diagnostics</button>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default TransportServicesPage;
