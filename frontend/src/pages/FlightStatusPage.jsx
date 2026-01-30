import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Plane, Clock, AlertTriangle, CheckCircle, Search, Edit2, RotateCw } from 'lucide-react';
import Modal from '../components/Modal';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
import './FleetShared.css';

const FlightStatusPage = () => {
    const [stats, setStats] = useState({ onTime: 0, delayed: 0, cancelled: 0, boarding: 0 });
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modal, setModal] = useState({ isOpen: false, data: null });
    const [updateForm, setUpdateForm] = useState({});
    const { subscribe, emit, connected } = useSocket();
    const { info, error: notifyError } = useNotification();

    const fetchData = useCallback(() => {
        if (!emit || !connected) return;
        setLoading(true);
        emit('request_flights');
        emit('request_flight_stats');
    }, [emit, connected]);

    useEffect(() => {
        if (connected) {
            fetchData();
        }
    }, [connected, fetchData]);

    useEffect(() => {
        const cleanup1 = subscribe('flights_data', (data) => {
            setList(data);
            setLoading(false);
        });
        const cleanup2 = subscribe('flight_stats_data', (data) => {
            setStats(data);
        });
        const cleanup3 = subscribe('flight_created', fetchData);
        const cleanup4 = subscribe('flight_updated', fetchData);
        const cleanup5 = subscribe('flight_deleted', fetchData);
        const cleanup6 = subscribe('flight_stats_updated', fetchData);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
            if (cleanup5) cleanup5();
            if (cleanup6) cleanup6();
        };
    }, [subscribe, fetchData]);

    const handleUpdateClick = (flight) => {
        setUpdateForm({
            id: flight.id,
            status: flight.status,
            delay_reason: flight.delay_reason || '',
            gate: flight.gate || ''
        });
        setModal({ isOpen: true, data: flight });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/flights/${updateForm.id}`, {
                ...modal.data,
                ...updateForm
            });
            fetchData();
            setModal({ isOpen: false, data: null });
        } catch (e) { alert('Update failed'); }
    };

    const StatusBadge = ({ status }) => {
        const map = { 'On Time': 'on-time', 'Delayed': 'delayed', 'Cancelled': 'cancelled', 'Boarding': 'boarding', 'In Flight': 'in-flight', 'Arrived': 'arrived', 'Scheduled': 'scheduled' };
        return <span className={`status-badge ${map[status] || 'scheduled'}`}>{status}</span>;
    };

    const renderUpdateForm = () => (
        <form id="statusForm" onSubmit={handleSave}>
            <div className="form-group">
                <label>Current Status</label>
                <select value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}>
                    <option>Scheduled</option><option>On Time</option><option>Boarding</option>
                    <option>In Flight</option><option>Arrived</option><option>Delayed</option><option>Cancelled</option>
                </select>
            </div>
            {updateForm.status === 'Delayed' && (
                <div className="form-group">
                    <label>Delay Reason</label>
                    <input required placeholder="e.g. Weather, Technical" value={updateForm.delay_reason} onChange={e => setUpdateForm({ ...updateForm, delay_reason: e.target.value })} />
                </div>
            )}
            <div className="form-group">
                <label>Gate Assignment</label>
                <input placeholder="e.g. A12" value={updateForm.gate} onChange={e => setUpdateForm({ ...updateForm, gate: e.target.value })} />
            </div>
        </form>
    );

    return (
        <div className="fleet-page">
            <div className="page-header" style={{ justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <button className="btn btn-neutral" onClick={fetchData}>
                    <RotateCw size={18} /> Refresh
                </button>
            </div>

            <div className="summary-cards-grid">
                <div className="summary-card green">
                    <div className="card-title"><span>On Time</span><CheckCircle size={18} /></div>
                    <div className="card-value">{stats.onTime}</div>
                </div>
                <div className="summary-card yellow">
                    <div className="card-title"><span>Delayed</span><Clock size={18} /></div>
                    <div className="card-value">{stats.delayed}</div>
                </div>
                <div className="summary-card red">
                    <div className="card-title"><span>Cancelled</span><AlertTriangle size={18} /></div>
                    <div className="card-value">{stats.cancelled}</div>
                </div>
                <div className="summary-card blue">
                    <div className="card-title"><span>Boarding</span><Plane size={18} /></div>
                    <div className="card-value">{stats.boarding}</div>
                </div>
            </div>

            <div className="table-container">
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', padding: '0.5rem 1rem', borderRadius: '8px', width: '300px' }}>
                        <Search size={16} color="var(--text-muted)" />
                        <input placeholder="Search flights..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ border: 'none', background: 'transparent', outline: 'none', marginLeft: '0.5rem', width: '100%' }} />
                    </div>
                </div>
                <table className="fleet-table">
                    <thead>
                        <tr>
                            <th>Flight No</th>
                            <th>Route</th>
                            <th>Departure</th>
                            <th>Status</th>
                            <th>Gate</th>
                            <th>Updates</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.filter(f => f.flight_no?.toLowerCase().includes(searchTerm.toLowerCase())).map(f => (
                            <tr key={f.id}>
                                <td><strong>{f.flight_no}</strong><div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.aircraft}</div></td>
                                <td>{f.route}</td>
                                <td>{new Date(f.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                <td><StatusBadge status={f.status} /></td>
                                <td><span style={{ fontWeight: 700 }}>{f.gate || '-'}</span></td>
                                <td style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{f.delay_reason}</td>
                                <td>
                                    <button className="btn-icon" onClick={() => handleUpdateClick(f)} title="Update Status">
                                        <Edit2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={modal.isOpen} onClose={() => setModal({ isOpen: false, data: null })} title={`Update Status: ${modal.data?.flight_no}`} footer={(
                <><button className="btn-icon" onClick={() => setModal({ isOpen: false })}>Cancel</button><button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }} onClick={handleSave}>Update</button></>
            )}>
                {renderUpdateForm()}
            </Modal>
        </div>
    );
};

export default FlightStatusPage;
