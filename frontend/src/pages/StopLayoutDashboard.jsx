import React, { useState, useEffect } from 'react';
import {
    MapPin, Bus, Clock, Layout, Plus, Search, Filter,
    MoreVertical, Info, Activity, Users, Settings,
    ShieldCheck, Accessibility, Coffee, Wind, Trash2, Edit3,
    TrendingUp, Map as MapIcon, Calendar, ArrowRight, CheckCircle2, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './StopLayoutDashboard.css';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';

const StopLayoutDashboard = () => {
    const [selectedStop, setSelectedStop] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterFacilities, setFilterFacilities] = useState('All');

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });
    const [formData, setFormData] = useState({});

    // --- Actions ---
    const handleCreate = () => {
        setModalMode('add');
        setFormData({});
        setShowModal(true);
    };

    const handleEdit = (stop) => {
        setModalMode('edit');
        setFormData(stop);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            id,
            title: 'Delete Stop',
            message: 'Are you sure you want to delete this stop? This action cannot be undone.'
        });
    };

    const handleConfirmDelete = () => {
        setStops(prev => prev.filter(s => s.id !== confirmModal.id));
        setConfirmModal({ isOpen: false, id: null });
    };

    const handleSave = () => {
        if (modalMode === 'edit') {
            setStops(prev => prev.map(s => s.id === formData.id ? { ...s, ...formData } : s));
        } else {
            const newId = `STP-00${stops.length + 1}`;
            const newItem = {
                id: newId,
                coordinates: { x: 50, y: 50 }, // Default center
                facilities: [],
                routes: [],
                crowdValue: 0,
                status: 'Active',
                ...formData
            };
            setStops(prev => [...prev, newItem]);
        }
        setShowModal(false);
    };

    // Mock Stops Data
    const [stops, setStops] = useState([
        {
            id: 'STP-001',
            name: 'Terminal 1 North Hub',
            location: '40.6413° N, 73.7781° W',
            address: 'T1 Departure Road, Zone A',
            landmarks: 'Near Duty Free Entrance, Gate 4',
            facilities: ['seating', 'shelter', 'accessibility', 'wifi'],
            routes: ['B-101', 'SH-44', 'EXP-05'],
            crowdValue: 35,
            status: 'Active',
            coordinates: { x: 25, y: 30 }
        },
        {
            id: 'STP-002',
            name: 'Main Terminal Plaza',
            location: '40.6420° N, 73.7795° W',
            address: 'Central Plaza, Level 1',
            landmarks: 'Opposite Baggage Claim 4',
            facilities: ['seating', 'accessibility', 'charging'],
            routes: ['B-101', 'B-102', 'L-22'],
            crowdValue: 85,
            status: 'Busy',
            coordinates: { x: 45, y: 55 }
        },
        {
            id: 'STP-003',
            name: 'Remote Parking Lot C',
            location: '40.6395° N, 73.7820° W',
            address: 'Lot C, Near Section 12',
            landmarks: 'Shuttle Pickup Point C',
            facilities: ['shelter', 'accessibility'],
            routes: ['P-Shuttle', 'P-CityLink'],
            crowdValue: 12,
            status: 'Active',
            coordinates: { x: 15, y: 75 }
        },
        {
            id: 'STP-004',
            name: 'Internal Transit Loop B',
            location: '40.6450° N, 73.7760° W',
            address: 'West Perimeter Road',
            landmarks: 'South of Hangar 4',
            facilities: ['seating', 'shelter'],
            routes: ['T-Loop', 'SH-44'],
            crowdValue: 55,
            status: 'Maintenance',
            coordinates: { x: 75, y: 25 }
        },
        {
            id: 'STP-005',
            name: 'VIP Executive Terminal',
            location: '40.6400° N, 73.7740° W',
            address: 'Executive Row, Bld 3',
            landmarks: 'Private Jet Center Entrance',
            facilities: ['seating', 'shelter', 'accessibility', 'wifi', 'charging'],
            routes: ['V-Limo', 'B-101'],
            crowdValue: 5,
            status: 'Active',
            coordinates: { x: 85, y: 65 }
        }
    ]);

    // Live Bus Arrivals Mock
    const arrivals = [
        { bus: 'B-101', dest: 'City Center', stop: 'Plaza Hub', eta: '3 min', status: 'On-Time' },
        { bus: 'SH-44', dest: 'Parking Lot C', stop: 'T1 North', eta: '7 min', status: 'Delayed' },
        { bus: 'EXP-05', dest: 'Airport Metro', stop: 'Central', eta: '12 min', status: 'On-Time' },
        { bus: 'L-22', dest: 'South Cargo', stop: 'Perimeter', eta: '15 min', status: 'On-Time' },
        { bus: 'B-102', dest: 'North Wharf', stop: 'Transit Link', eta: '22 min', status: 'Cancelled' }
    ];

    const filteredStops = stops.filter(s =>
        (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.id.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (filterFacilities === 'All' || s.facilities.includes(filterFacilities))
    );

    const getCrowdClass = (val) => {
        if (val < 40) return 'crowd-low';
        if (val < 75) return 'crowd-med';
        return 'crowd-high';
    };

    return (
        <div className="stop-layout-dashboard">
            {/* Header with Quick Actions */}
            <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', background: 'transparent' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 900, background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
                        Advanced Transport Hub
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: 500 }}>
                        Interactive Strategy Map & Real-time Fleet Monitoring
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="icon-btn-text">
                        <Settings size={18} /> Network Settings
                    </button>
                    <button className="primary-btn-icon" onClick={handleCreate}>
                        <Plus size={18} /> Add New Stop
                    </button>
                </div>
            </header>

            {/* KPI Summary Row */}
            <div className="kpi-grid">
                <div className="kpi-card-premium success">
                    <div className="kpi-label-group">
                        <span>Total Active Stops</span>
                        <div className="kpi-icon-box"><MapPin size={18} /></div>
                    </div>
                    <div className="kpi-value-group">
                        <h2>42</h2>
                        <span className="kpi-trend up">+3 new</span>
                    </div>
                </div>
                <div className="kpi-card-premium">
                    <div className="kpi-label-group">
                        <span>Bus Routes Sync</span>
                        <div className="kpi-icon-box"><Bus size={18} /></div>
                    </div>
                    <div className="kpi-value-group">
                        <h2>18</h2>
                        <span className="kpi-trend up">Live</span>
                    </div>
                </div>
                <div className="kpi-card-premium warning">
                    <div className="kpi-label-group">
                        <span>Peak Crowd Density</span>
                        <div className="kpi-icon-box"><Users size={18} /></div>
                    </div>
                    <div className="kpi-value-group">
                        <h2>74%</h2>
                        <span className="kpi-trend down">+12% vs last hr</span>
                    </div>
                </div>
                <div className="kpi-card-premium danger">
                    <div className="kpi-label-group">
                        <span>Service Delays</span>
                        <div className="kpi-icon-box"><Clock size={18} /></div>
                    </div>
                    <div className="kpi-value-group">
                        <h2>04</h2>
                        <span className="kpi-trend up">Alert</span>
                    </div>
                </div>
            </div>

            {/* Main Interactive Map & Arrivals Board */}
            <div className="dashboard-grid-main">
                <div className="map-visual-card">
                    <div className="card-header-flex">
                        <h3><MapIcon size={20} color="#3b82f6" /> Strategic Node Map</h3>
                    </div>

                    <div className="map-container-sim">
                        <div className="map-grid-overlay"></div>
                        {stops.map(stop => (
                            <motion.div
                                key={stop.id}
                                className={`stop-marker ${selectedStop?.id === stop.id ? 'active' : ''}`}
                                style={{ top: `${stop.coordinates.y}%`, left: `${stop.coordinates.x}%` }}
                                onClick={() => setSelectedStop(stop)}
                                whileHover={{ scale: 1.1 }}
                            >
                                <div className="marker-dot"></div>
                                <div className="marker-label">{stop.name}</div>
                            </motion.div>
                        ))}
                        <div className="route-line-sim" style={{ width: '20%', top: '30%', left: '25%', transform: 'rotate(25deg)' }}></div>
                        <div className="route-line-sim" style={{ width: '25%', top: '55%', left: '45%', transform: 'rotate(-45deg)' }}></div>
                    </div>
                </div>

                <div className="live-arrivals-panel">
                    <h3><Activity size={20} color="#34d399" /> Live Arrival Board</h3>
                    <div className="arrival-list">
                        {arrivals.map((arr, i) => (
                            <motion.div
                                key={i}
                                className="arrival-item"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <div className="bus-info">
                                    <div className="bus-number-badge">{arr.bus}</div>
                                    <div className="bus-dest">
                                        <span className="bus-name">{arr.dest}</span>
                                        <span className="bus-stop-name">via {arr.stop}</span>
                                    </div>
                                </div>
                                <div className="arrival-timer">
                                    <span className="time-val" style={{ color: arr.status === 'Delayed' ? '#fbbf24' : arr.status === 'Cancelled' ? '#ef4444' : '#34d399' }}>
                                        {arr.status === 'Cancelled' ? 'N/A' : arr.eta}
                                    </span>
                                    <span className="time-status">{arr.status}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                    <div style={{ marginTop: '2rem', padding: '1.25rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '16px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Info size={18} color="#60a5fa" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#93c5fd' }}>Operational Status</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0.75rem 0 0' }}>The network is operating at 94% efficiency.</p>
                    </div>
                </div>
            </div>

            {/* Management Table */}
            <div className="stops-management-card">
                <div className="card-header-flex">
                    <h3><Layout size={20} color="#3b82f6" /> Infrastructure Inventory</h3>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search Stop ID / Name..."
                                style={{ padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.9rem', width: '250px' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <table className="data-table-premium">
                    <thead>
                        <tr>
                            <th>Stop Detail</th>
                            <th>Location / Landmark</th>
                            <th>Bus Routes</th>
                            <th>Facilities</th>
                            <th>Crowd</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStops.map(stop => (
                            <tr key={stop.id}>
                                <td><b>{stop.name}</b><br /><small>{stop.id}</small></td>
                                <td>{stop.address}<br /><small>{stop.landmarks}</small></td>
                                <td>{stop.routes.join(', ')}</td>
                                <td>
                                    <div className="facility-icons">
                                        <div className={`facility-icon ${stop.facilities.includes('accessibility') ? '' : 'muted'}`}><Accessibility size={14} /></div>
                                        <div className={`facility-icon ${stop.facilities.includes('wifi') ? '' : 'muted'}`}><Wind size={14} /></div>
                                    </div>
                                </td>
                                <td>
                                    <div className="crowd-meter">
                                        <div className={`crowd-fill ${getCrowdClass(stop.crowdValue)}`} style={{ width: `${stop.crowdValue}%` }}></div>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button onClick={() => handleEdit(stop)} className="icon-btn" style={{ color: '#3b82f6' }}><Edit3 size={14} /></button>
                                        <button onClick={() => handleDelete(stop.id)} className="icon-btn" style={{ color: '#ef4444' }}><Trash2 size={14} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Analytics Section */}
            <div className="analytics-section">
                <div className="chart-card-sim">
                    <h4 style={{ margin: 0 }}><TrendingUp size={16} /> Daily Passenger Flow</h4>
                    <div className="chart-bars-sim">
                        {[45, 62, 85, 30, 95, 70, 55].map((h, i) => (
                            <div key={i} className="chart-bar-wrap">
                                <motion.div className="chart-bar-fill" initial={{ height: 0 }} animate={{ height: `${h}%` }}></motion.div>
                                <span className="chart-label">D{i + 1}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="chart-card-sim">
                    <h4 style={{ margin: 0 }}><Clock size={16} /> Peak Hour Efficiency</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        {[
                            { label: 'Morning Peak', val: 92 },
                            { label: 'Noon Lull', val: 45 },
                            { label: 'Evening Peak', val: 98 }
                        ].map((p, i) => (
                            <div key={i}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
                                    <span>{p.label}</span>
                                    <span>{p.val}%</span>
                                </div>
                                <div className="crowd-meter" style={{ width: '100%', height: '6px' }}>
                                    <div className="crowd-fill" style={{ width: `${p.val}%`, background: '#3b82f6' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Selected Stop Sidebar */}
            <AnimatePresence>
                {selectedStop && (
                    <motion.div
                        initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }}
                        style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: '380px', background: 'white', zIndex: 1000, boxShadow: '-5px 0 20px rgba(0,0,0,0.1)', padding: '2rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <div style={{ background: '#eff6ff', color: '#3b82f6', padding: '0.5rem', borderRadius: '8px' }}><MapPin size={24} /></div>
                            <button onClick={() => setSelectedStop(null)} style={{ border: 'none', background: 'none' }}><Plus style={{ transform: 'rotate(45deg)' }} /></button>
                        </div>
                        <h2 style={{ margin: '1rem 0 0.5rem' }}>{selectedStop.name}</h2>
                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', margin: '1rem 0' }}>
                            <small style={{ color: '#94a3b8' }}>LOCATION</small>
                            <div style={{ fontWeight: 600 }}>{selectedStop.location}</div>
                        </div>
                        <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                            <button style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white' }}>Cancel</button>
                            <button style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', background: '#3b82f6', color: 'white', border: 'none' }}>Save Changes</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={modalMode === 'add' ? 'Add New Stop' : 'Edit Stop Details'}
                footer={
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button className="btn-outline" onClick={() => setShowModal(false)} style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'white' }}>Cancel</button>
                        <button className="btn-primary" onClick={handleSave} style={{ padding: '0.6rem 1.2rem', borderRadius: '8px', border: 'none', background: 'var(--primary)', color: 'white' }}>{modalMode === 'add' ? 'Create' : 'Save Changes'}</button>
                    </div>
                }
            >
                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Name</label>
                        <input type="text" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Address</label>
                        <input type="text" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Location (Lat, Long)</label>
                        <input type="text" value={formData.location || ''} onChange={e => setFormData({ ...formData, location: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                    </div>
                    <div className="form-group">
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>Status</label>
                        <select value={formData.status || 'Active'} onChange={e => setFormData({ ...formData, status: e.target.value })} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                            <option>Active</option>
                            <option>Busy</option>
                            <option>Maintenance</option>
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
                confirmLabel="Delete Stop"
            />
        </div>
    );
};

export default StopLayoutDashboard;
