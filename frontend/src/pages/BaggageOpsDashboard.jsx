import React, { useState, useEffect } from 'react';
import {
    Briefcase, Search, Filter, Printer, CheckCircle, Clock, Package,
    MapPin, Camera, User, Tag, AlertTriangle, ArrowRight, UploadCloud, Edit2, Trash2, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';

const BaggageEditForm = ({ modalType, initialData, onSave, onCancel }) => {
    const [localData, setLocalData] = React.useState(initialData || {});

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div style={{ padding: '1rem' }}>
            {modalType === 'baggage' ? (
                <>
                    <div className="form-group">
                        <label>Weight (kg)</label>
                        <input
                            type="number"
                            value={localData.weight || ''}
                            onChange={e => handleChange('weight', e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select
                            value={localData.status || ''}
                            onChange={e => handleChange('status', e.target.value)}
                        >
                            <option>Checked-in</option>
                            <option>Loaded</option>
                            <option>Claimed</option>
                            <option>Lost</option>
                        </select>
                    </div>
                </>
            ) : (
                <>
                    <div className="form-group">
                        <label>Item Name</label>
                        <input
                            type="text"
                            value={localData.item_name || ''}
                            onChange={e => handleChange('item_name', e.target.value)}
                            autoFocus
                        />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select
                            value={localData.status || ''}
                            onChange={e => handleChange('status', e.target.value)}
                        >
                            <option>Found</option>
                            <option>Claimed</option>
                            <option>Unclaimed</option>
                        </select>
                    </div>
                </>
            )}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
                <button className="btn btn-primary" onClick={() => onSave(localData)}>Save Changes</button>
            </div>
        </div>
    );
};

const BaggageOpsDashboard = ({ initialMode = 'check-in' }) => {
    // Mode: 'check-in' (Check-in Bag) | 'lost-found' (Lost & Found)
    const [activeMode, setActiveMode] = useState(initialMode);

    // Check-in State
    const [checkInForm, setCheckInForm] = useState({
        paxName: '', ticketId: '', bagsCount: 1, weight: '', tagId: 'TAG-' + Math.floor(1000 + Math.random() * 9000)
    });

    // Lost & Found State
    const [lostForm, setLostForm] = useState({
        item: '', category: 'Electronics', description: '', location: '', date: '', status: 'Found', paxName: ''
    });

    const [loading, setLoading] = useState(false);
    const { success, error, info } = useNotification();
    const [notification, setNotification] = useState(null);
    const { subscribe } = useSocket();

    // Data State
    const [checkedBags, setCheckedBags] = useState([]);
    const [lostItems, setLostItems] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('baggage'); // baggage | lost-found
    const [formData, setFormData] = useState({});
    const [selectedItem, setSelectedItem] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, type: 'baggage' });

    useEffect(() => {
        fetchBags();
        fetchLostItems();
    }, []);

    // WebSocket Real-time Listeners
    useEffect(() => {
        const cleanup1 = subscribe('resource_created_baggage', () => fetchBags());
        const cleanup2 = subscribe('resource_updated_baggage', () => fetchBags());
        const cleanup3 = subscribe('resource_deleted_baggage', () => fetchBags());

        const cleanup4 = subscribe('resource_created_lost-found', () => fetchLostItems());
        const cleanup5 = subscribe('resource_updated_lost-found', () => fetchLostItems());

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
            if (cleanup5) cleanup5();
        };
    }, [subscribe]);

    const fetchBags = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/resources/baggage');
            // Adapt backend fields to frontend names if needed, or update frontend to use backend names
            const adapted = res.data.map(b => ({
                id: b.id,
                tag: b.tag_id || 'N/A',
                pax: b.passenger_name || 'Anonymous',
                weight: (b.weight || 0) + 'kg',
                status: b.status,
                time: new Date(b.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
            setCheckedBags(adapted);
        } catch (e) { console.error('Failed to fetch baggage:', e); }
    };

    const fetchLostItems = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/resources/lost-found');
            setLostItems(res.data);
        } catch (e) { console.error('Failed to fetch lost items:', e); }
    };

    const handleCheckIn = async (e) => {
        if (e) e.preventDefault();
        if (!checkInForm.paxName || !checkInForm.weight) {
            showNotification('Please fill in passenger name and weight', 'error');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                tag_id: checkInForm.tagId,
                weight: parseFloat(checkInForm.weight),
                status: 'Checked-in',
                // For demo purposes, we'll associate with a default passenger/flight if IDs aren't provided
                passenger_id: 1,
                flight_id: 1
            };

            await axios.post('http://localhost:5000/api/resources/baggage', payload);
            fetchBags(); // Refresh list from server

            showNotification(`Tag ${checkInForm.tagId} generated and sent to printer!`, 'success');

            // Reset form with new Tag ID
            setCheckInForm({
                paxName: '',
                ticketId: '',
                bagsCount: 1,
                weight: '',
                tagId: 'TAG-' + Math.floor(1000 + Math.random() * 9000)
            });
        } catch (error) {
            console.error('Check-in failed:', error);
            showNotification('Failed to process baggage check-in', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 4000);
    };

    const handleEdit = async (type, id) => {
        const resource = type === 'baggage' ? 'baggage' : 'lost-found';
        try {
            const res = await axios.get(`http://localhost:5000/api/resources/${resource}/${id}`);
            setSelectedItem(res.data);
            setFormData(res.data);
            setModalType(type);
            setShowModal(true);
        } catch (err) {
            error('Failed to fetch details');
        }
    };

    const handleDelete = (type, id) => {
        setConfirmModal({
            isOpen: true,
            id,
            type,
            title: `Delete ${type === 'baggage' ? 'Baggage' : 'Lost Item'} Record`,
            message: 'Are you sure you want to permanently delete this record?'
        });
    };

    const handleConfirmDelete = async () => {
        const resource = confirmModal.type === 'baggage' ? 'baggage' : 'lost-found';
        try {
            await axios.delete(`http://localhost:5000/api/resources/${resource}/${confirmModal.id}`);
            success('Record deleted successfully');
        } catch (err) {
            error('Failed to delete record');
        }
        setConfirmModal({ ...confirmModal, isOpen: false });
    };

    const handleSave = async (updatedData) => {
        const resource = modalType === 'baggage' ? 'baggage' : 'lost-found';
        try {
            await axios.put(`http://localhost:5000/api/resources/${resource}/${updatedData.id}`, updatedData);
            success('Record updated successfully');
            setShowModal(false);
        } catch (err) {
            error('Failed to update record');
        }
    };



    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto', fontFamily: "'Inter', sans-serif", position: 'relative' }}>

            {/* Notification Toast */}
            <AnimatePresence>
                {notification && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 20 }}
                        exit={{ opacity: 0, y: -50 }}
                        style={{
                            position: 'fixed',
                            top: 10,
                            right: '50%',
                            transform: 'translateX(50%)',
                            zIndex: 1000,
                            padding: '1rem 2rem',
                            borderRadius: '12px',
                            background: notification.type === 'success' ? '#10b981' : '#ef4444',
                            color: 'white',
                            fontWeight: 600,
                            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}
                    >
                        {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                        {notification.message}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header / Toggle */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '2rem' }}>
                <div className="tab-switcher">
                    <button
                        onClick={() => setActiveMode('check-in')}
                        className={`btn-tactical-mode ${activeMode === 'check-in' ? 'active' : ''}`}
                    >
                        <Briefcase size={16} /> Bag Check-in
                    </button>
                    <button
                        onClick={() => setActiveMode('lost-found')}
                        className={`btn-tactical-mode ${activeMode === 'lost-found' ? 'active' : ''}`}
                        style={{ color: activeMode === 'lost-found' ? 'white' : '#ef4444' }}
                    >
                        <AlertTriangle size={16} /> Lost & Found
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>

                {/* --- LEFT PANEL: FORMS --- */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {activeMode === 'check-in' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0 }}><Tag color="#3b82f6" /> New Bag Check-in</h2>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label style={labelStyle}>Passenger Name</label>
                                    <div style={{ position: 'relative' }}>
                                        <User size={18} style={iconStyle} />
                                        <input
                                            type="text"
                                            placeholder="Search passenger..."
                                            style={inputStyle}
                                            value={checkInForm.paxName}
                                            onChange={(e) => setCheckInForm({ ...checkInForm, paxName: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label style={labelStyle}>Ticket / Booking ID</label>
                                    <div style={{ position: 'relative' }}>
                                        <Tag size={18} style={iconStyle} />
                                        <input
                                            type="text"
                                            placeholder="TKT-XXXX"
                                            style={inputStyle}
                                            value={checkInForm.ticketId}
                                            onChange={(e) => setCheckInForm({ ...checkInForm, ticketId: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Route</div>
                                    <div style={{ fontWeight: 600 }}>JFK <ArrowRight size={12} /> LHR</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Flight</div>
                                    <div style={{ fontWeight: 600 }}>FL-101</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Date</div>
                                    <div style={{ fontWeight: 600 }}>25 Mar 2024</div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                                <div>
                                    <label style={labelStyle}>Bag Count</label>
                                    <select style={inputStyle}>
                                        <option>1 Bag</option>
                                        <option>2 Bags</option>
                                        <option>3+ Bags</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>Total Weight (kg)</label>
                                    <input
                                        type="number"
                                        placeholder="e.g. 23.5"
                                        style={inputStyle}
                                        value={checkInForm.weight}
                                        onChange={(e) => setCheckInForm({ ...checkInForm, weight: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Generated Tag ID</label>
                                    <div style={{ ...inputStyle, background: '#eff6ff', color: '#3b82f6', fontWeight: 700, border: '1px solid #bfdbfe' }}>
                                        {checkInForm.tagId}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                                <button
                                    onClick={handleCheckIn}
                                    disabled={loading}
                                    style={{
                                        flex: 1,
                                        padding: '1rem',
                                        background: loading ? '#94a3b8' : '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontWeight: 600,
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <Printer size={20} /> {loading ? 'Processing...' : 'Generate & Print Tag'}
                                </button>
                                <button
                                    onClick={() => setCheckInForm({
                                        paxName: '', ticketId: '', bagsCount: 1, weight: '', tagId: 'TAG-' + Math.floor(1000 + Math.random() * 9000)
                                    })}
                                    style={{ padding: '1rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', color: '#64748b' }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {activeMode === 'lost-found' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0, color: '#b91c1c' }}><AlertTriangle color="#ef4444" /> Report Lost Item</h2>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label style={labelStyle}>Item Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Blue Backpack"
                                        style={inputStyle}
                                        value={lostForm.item}
                                        onChange={(e) => setLostForm({ ...lostForm, item: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Category</label>
                                    <select
                                        style={inputStyle}
                                        value={lostForm.category}
                                        onChange={(e) => setLostForm({ ...lostForm, category: e.target.value })}
                                    >
                                        <option>Electronics</option>
                                        <option>Baggage</option>
                                        <option>Clothing</option>
                                        <option>Documents</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Associated Passenger Name (Optional)</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={18} style={iconStyle} />
                                    <input
                                        type="text"
                                        placeholder="Search passenger..."
                                        style={inputStyle}
                                        value={lostForm.paxName}
                                        onChange={(e) => setLostForm({ ...lostForm, paxName: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Description (Color, Size, Brand...)</label>
                                <textarea
                                    rows="3"
                                    placeholder="Describe the item details..."
                                    style={{ ...inputStyle, resize: 'none' }}
                                    value={lostForm.description}
                                    onChange={(e) => setLostForm({ ...lostForm, description: e.target.value })}
                                ></textarea>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label style={labelStyle}>Last Seen Location</label>
                                    <div style={{ position: 'relative' }}>
                                        <MapPin size={18} style={iconStyle} />
                                        <input
                                            type="text"
                                            placeholder="e.g. Gate B4"
                                            style={inputStyle}
                                            value={lostForm.location}
                                            onChange={(e) => setLostForm({ ...lostForm, location: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label style={labelStyle}>Date Lost</label>
                                    <input
                                        type="date"
                                        style={inputStyle}
                                        value={lostForm.date}
                                        onChange={(e) => setLostForm({ ...lostForm, date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '2rem', textAlign: 'center', marginBottom: '2rem', cursor: 'pointer', background: '#f8fafc' }}>
                                <UploadCloud size={32} color="#64748b" />
                                <div style={{ color: '#64748b', marginTop: '8px', fontSize: '0.9rem' }}>Click to upload photo of item</div>
                            </div>

                            <button
                                onClick={handleReportLost}
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: loading ? '#94a3b8' : '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: 600,
                                    cursor: loading ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {loading ? 'Submitting...' : 'Submit Report'}
                            </button>
                        </motion.div>
                    )}
                </div>


                {/* --- RIGHT PANEL: LIVE STATUS --- */}
                <div>
                    {activeMode === 'check-in' ? (
                        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e2e8f0' }}>
                            <h3 style={{ margin: '0 0 1rem 0' }}>Recent Check-ins</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {checkedBags.map(bag => (
                                    <div key={bag.id} style={{ padding: '1rem', background: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid #3b82f6', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{bag.tag}</span>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => handleEdit('baggage', bag.id)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0 }}><Edit2 size={14} /></button>
                                                <button onClick={() => handleDelete('baggage', bag.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}><Trash2 size={14} /></button>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{bag.time}</span>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.9rem', marginBottom: '8px', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <User size={14} color="#64748b" /> {bag.pax}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{bag.weight}</span>
                                            <span style={{ padding: '2px 8px', background: '#dcfce7', color: '#166534', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600 }}>{bag.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1px solid #e2e8f0' }}>
                            <h3 style={{ margin: '0 0 1rem 0' }}>Recent Found Items</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {lostItems.map(item => (
                                    <div key={item.id} style={{ padding: '1rem', background: '#fff7ed', borderRadius: '12px', borderLeft: '4px solid #f97316' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>{item.item}</div>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => handleEdit('lost-found', item.id)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0 }}><Edit2 size={14} /></button>
                                                <button onClick={() => handleDelete('lost-found', item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '8px' }}><MapPin size={12} /> {item.location}</div>
                                        {item.passenger_name && (
                                            <div style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <User size={12} color="#64748b" /> {item.passenger_name}
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.date}</span>
                                            <span style={{
                                                padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600,
                                                background: item.status === 'Found' ? '#dcfce7' : '#e2e8f0',
                                                color: item.status === 'Found' ? '#166534' : '#475569'
                                            }}>{item.status}</span>
                                        </div>
                                        <button style={{ width: '100%', marginTop: '10px', padding: '6px', background: 'white', border: '1px solid #fdba74', color: '#c2410c', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>Claim Item</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={`Edit ${modalType === 'baggage' ? 'Baggage Record' : 'Lost Item'}`}
            >
                {showModal && (
                    <BaggageEditForm
                        modalType={modalType}
                        initialData={formData}
                        onSave={handleSave}
                        onCancel={() => setShowModal(false)}
                    />
                )}
            </Modal>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
            />
        </div>
    );
};

// Styles
const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' };
const inputStyle = { width: '100%', padding: '0.7rem 0.7rem 0.7rem 2.2rem', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', fontFamily: 'inherit', fontSize: '0.9rem' };
const iconStyle = { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' };

export default BaggageOpsDashboard;
