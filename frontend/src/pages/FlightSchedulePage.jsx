import React, { useState, useEffect } from 'react';
import { Search, Calendar, Filter, ArrowRight, Plane, Info, Clock, MapPin, Users, Plus, Edit2, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/rbac';
import './FlightSchedulePage.css';

const FlightSchedulePage = () => {
    const { user } = useAuth();
    const canCreate = hasPermission(user, 'Flight Schedule', 'create');
    const canUpdate = hasPermission(user, 'Flight Schedule', 'edit');
    const canDelete = hasPermission(user, 'Flight Schedule', 'delete');

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
    const [flights, setFlights] = useState([]);
    const [filteredFlights, setFilteredFlights] = useState([]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('add'); // 'add' or 'edit'
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null });

    // Form Data
    const [formData, setFormData] = useState({
        flightNo: '', airline: '', from: '', to: '',
        depTime: '', arrTime: '', terminal: '', gate: '',
        status: 'Scheduled', seats: 0, stops: []
    });

    const mockFlights = [
        { id: 1, flightNo: 'BA-249', airline: 'British Airways', from: 'LHR', to: 'JFK', stops: ['LHR', 'JFK'], depTime: '10:30', arrTime: '13:45', terminal: 'T5', gate: 'B12', status: 'On Time', seats: 42 },
        { id: 2, flightNo: 'LH-112', airline: 'Lufthansa', from: 'FRA', to: 'HND', stops: ['FRA', 'MUC', 'HND'], depTime: '14:00', arrTime: '08:20', terminal: 'T1', gate: 'A05', status: 'Boarding', seats: 8 },
        { id: 3, flightNo: 'AF-445', airline: 'Air France', from: 'CDG', to: 'LAX', stops: ['CDG', 'YYZ', 'LAX'], depTime: '16:15', arrTime: '19:30', terminal: 'T2E', gate: 'K32', status: 'Delayed', seats: 156 },
        { id: 4, flightNo: 'EK-201', airline: 'Emirates', from: 'DXB', to: 'SYD', stops: ['DXB', 'SYD'], depTime: '22:00', arrTime: '14:00', terminal: 'T3', gate: 'C18', status: 'Scheduled', seats: 210 },
        { id: 5, flightNo: 'AA-088', airline: 'American Airlines', from: 'DFW', to: 'LHR', stops: ['DFW', 'LHR'], depTime: '09:15', arrTime: '22:30', terminal: 'T3', gate: '42', status: 'On Time', seats: 5 },
        { id: 6, flightNo: 'SQ-321', airline: 'Singapore Airlines', from: 'SIN', to: 'EWR', stops: ['SIN', 'FRA', 'EWR'], depTime: '11:45', arrTime: '18:15', terminal: 'T3', gate: 'B02', status: 'On Time', seats: 88 },
        { id: 7, flightNo: 'DL-442', airline: 'Delta Air Lines', from: 'ATL', to: 'AMS', stops: ['ATL', 'AMS'], depTime: '17:50', arrTime: '07:10', terminal: 'T4', gate: 'F12', status: 'Cancelled', seats: 0 },
        { id: 8, flightNo: 'QR-007', airline: 'Qatar Airways', from: 'DOH', to: 'LHR', stops: ['DOH', 'LHR'], depTime: '08:00', arrTime: '13:15', terminal: 'T4', gate: '15', status: 'On Time', seats: 24 },
        { id: 9, flightNo: 'CX-840', airline: 'Cathay Pacific', from: 'HKG', to: 'JFK', stops: ['HKG', 'YVR', 'JFK'], depTime: '19:00', arrTime: '22:15', terminal: 'T1', gate: '28', status: 'Scheduled', seats: 112 },
        { id: 10, flightNo: 'UA-901', airline: 'United Airlines', from: 'SFO', to: 'NRT', stops: ['SFO', 'NRT'], depTime: '12:30', arrTime: '16:45', terminal: 'G', gate: 'G92', status: 'On Time', seats: 15 }
    ];

    useEffect(() => {
        // In a real app, you'd fetch data here
        setFlights(mockFlights);
    }, []);

    useEffect(() => {
        let result = flights;

        if (searchTerm) {
            result = result.filter(f =>
                f.flightNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                f.airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
                f.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
                f.to.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== 'All') {
            result = result.filter(f => f.status === statusFilter);
        }

        setFilteredFlights(result);
    }, [searchTerm, statusFilter, flights]);

    const getStatusClass = (status) => {
        return `status-pill status-${status.toLowerCase().replace(' ', '-')}`;
    };

    const getSeatsClass = (seats) => {
        if (seats === 0) return 'seats-low';
        if (seats < 20) return 'seats-med';
        return 'seats-high';
    };

    // --- ACTIONS ---
    const handleCreate = () => {
        setModalType('add');
        setFormData({
            flightNo: '', airline: '', from: '', to: '',
            depTime: '', arrTime: '', terminal: '', gate: '',
            status: 'Scheduled', seats: 0, stops: []
        });
        setShowModal(true);
    };

    const handleEdit = (flight) => {
        setModalType('edit');
        setSelectedFlight(flight);
        setFormData(flight);
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            id,
            title: 'Delete Flight',
            message: 'Are you sure you want to delete this flight from the schedule?'
        });
    };

    const handleConfirmDelete = () => {
        if (confirmModal.id) {
            setFlights(prev => prev.filter(f => f.id !== confirmModal.id));
        }
        setConfirmModal({ isOpen: false, id: null });
    };

    const handleSave = () => {
        if (modalType === 'edit' && selectedFlight) {
            setFlights(prev => prev.map(f => f.id === selectedFlight.id ? { ...f, ...formData } : f));
        } else {
            const newFlight = {
                id: Math.max(...flights.map(f => f.id), 0) + 1,
                ...formData,
                stops: formData.stops.length > 0 ? formData.stops : [formData.from, formData.to]
            };
            setFlights(prev => [...prev, newFlight]);
        }
        setShowModal(false);
    };

    return (
        <div className="flight-schedule-page">
            <header className="schedule-header" style={{ marginBottom: '1.5rem' }}></header>

            <div className="schedule-table-card">
                <div className="table-scroll">
                    <table className="schedule-table">
                        <thead>
                            <tr>
                                <th>Flight No</th>
                                <th>Airline</th>
                                <th>Route</th>
                                <th>Landing Stops</th>
                                <th>Departure</th>
                                <th>Arrival</th>
                                <th>Term</th>
                                <th>Gate</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Seats</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFlights.length > 0 ? (
                                filteredFlights.map((flight) => (
                                    <tr key={flight.id}>
                                        <td className="flight-no-cell">{flight.flightNo}</td>
                                        <td className="airline-cell">
                                            <div className="airline-logo">
                                                {flight.airline.charAt(0)}
                                            </div>
                                            {flight.airline}
                                        </td>
                                        <td>
                                            <div className="route-text">
                                                <strong>{flight.from}</strong>
                                                <ArrowRight size={14} className="route-arrow" />
                                                <strong>{flight.to}</strong>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="landing-stops">
                                                {flight.stops.map((stop, index) => (
                                                    <React.Fragment key={index}>
                                                        <span className="stop-code">{stop}</span>
                                                        {index < flight.stops.length - 1 && (
                                                            <ArrowRight size={10} style={{ margin: '0 4px', color: '#94a3b8' }} />
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="time-cell">
                                                <span className="time-main">{flight.depTime}</span>
                                                <span className="time-sub">Local Time</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="time-cell">
                                                <span className="time-main">{flight.arrTime}</span>
                                                <span className="time-sub">Est. Arrival</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge badge-terminal">{flight.terminal}</span>
                                        </td>
                                        <td>
                                            <span className="badge badge-gate">{flight.gate}</span>
                                        </td>
                                        <td>
                                            <span className={getStatusClass(flight.status)}>
                                                {flight.status}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <span className={`seats-cell ${getSeatsClass(flight.seats)}`}>
                                                {flight.seats}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="10" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                            <Info size={40} strokeWidth={1} />
                                            <p>No flights found matching your search criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="table-footer">
                    <span>Showing {filteredFlights.length} of {flights.length} flights</span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="icon-btn-sm" title="Refresh Service" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                            <Clock size={16} />
                        </button>
                    </div>
                </div>
            </div>
            {/* Flight Form Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={modalType === 'add' ? 'Add New Flight' : 'Edit Flight'}
                footer={
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                        <button className="btn btn-primary" onClick={handleSave}>{modalType === 'add' ? 'Create Flight' : 'Update Flight'}</button>
                    </div>
                }
            >
                <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Flight No</label>
                        <input type="text" className="form-input" value={formData.flightNo} onChange={e => setFormData({ ...formData, flightNo: e.target.value })} placeholder="e.g. BA-249" />
                    </div>
                    <div className="form-group">
                        <label>Airline</label>
                        <input type="text" className="form-input" value={formData.airline} onChange={e => setFormData({ ...formData, airline: e.target.value })} placeholder="e.g. British Airways" />
                    </div>
                    <div className="form-group">
                        <label>From (Origin)</label>
                        <input type="text" className="form-input" value={formData.from} onChange={e => setFormData({ ...formData, from: e.target.value })} placeholder="e.g. LHR" />
                    </div>
                    <div className="form-group">
                        <label>To (Destination)</label>
                        <input type="text" className="form-input" value={formData.to} onChange={e => setFormData({ ...formData, to: e.target.value })} placeholder="e.g. JFK" />
                    </div>
                    <div className="form-group">
                        <label>Departure Time</label>
                        <input type="time" className="form-input" value={formData.depTime} onChange={e => setFormData({ ...formData, depTime: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Arrival Time</label>
                        <input type="time" className="form-input" value={formData.arrTime} onChange={e => setFormData({ ...formData, arrTime: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Terminal</label>
                        <input type="text" className="form-input" value={formData.terminal} onChange={e => setFormData({ ...formData, terminal: e.target.value })} placeholder="e.g. T5" />
                    </div>
                    <div className="form-group">
                        <label>Gate</label>
                        <input type="text" className="form-input" value={formData.gate} onChange={e => setFormData({ ...formData, gate: e.target.value })} placeholder="e.g. B12" />
                    </div>
                    <div className="form-group">
                        <label>Status</label>
                        <select className="form-select" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                            <option value="Scheduled">Scheduled</option>
                            <option value="On Time">On Time</option>
                            <option value="Delayed">Delayed</option>
                            <option value="Boarding">Boarding</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Seats Available</label>
                        <input type="number" className="form-input" value={formData.seats} onChange={e => setFormData({ ...formData, seats: parseInt(e.target.value) || 0 })} />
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
                confirmLabel="Delete Flight"
            />
        </div>
    );
};

export default FlightSchedulePage;
