import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    Plane, User, ShieldCheck, Info, Search, Save,
    RotateCcw, UserPlus, Users, Trash2, ChevronRight,
    Activity, CheckCircle, Smartphone, MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './SeatAssignmentDashboard.css';

const SeatAssignmentDashboard = () => {
    const [flights, setFlights] = useState([]);
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [selectedSeat, setSelectedSeat] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [seats, setSeats] = useState([]);
    const [unassignedPax, setUnassignedPax] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState(null);

    // Initialize Layout
    const rows = 10;
    const cols = ['A', 'B', 'C', '', 'D', 'E', 'F']; // With aisle

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/flights');
                const flightList = res.data.flights || res.data || [];
                setFlights(flightList);
                if (flightList.length > 0) {
                    setSelectedFlight(flightList[0]);
                }
            } catch (err) {
                console.error('Failed to fetch flights', err);
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    const fetchSeatData = useCallback(async () => {
        if (!selectedFlight) return;
        try {
            const [seatsRes, unassignedRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/seats/flight/${selectedFlight.id}`),
                axios.get(`http://localhost:5000/api/seats/unassigned/${selectedFlight.id}`)
            ]);

            // Map the physical seats (10x6) and overlay assignments
            const cabinMap = [];
            for (let r = 1; r <= rows; r++) {
                ['A', 'B', 'C', 'D', 'E', 'F'].forEach(c => {
                    const label = `${r}${c}`;
                    const assignment = seatsRes.data.find(s => s.seat_number === label);
                    cabinMap.push({
                        id: label,
                        label: label,
                        status: assignment ? (assignment.passenger_id ? 'assigned' : 'blocked') : 'available',
                        class: r < 3 ? 'First' : (r < 6 ? 'Business' : 'Economy'),
                        passenger: assignment ? { name: assignment.passenger_name, id: assignment.passenger_id } : null
                    });
                });
            }
            setSeats(cabinMap);
            setUnassignedPax(unassignedRes.data);
        } catch (err) {
            console.error('Failed to fetch seat data', err);
        }
    }, [selectedFlight]);

    useEffect(() => {
        fetchSeatData();
    }, [fetchSeatData]);

    const handleSeatAction = async (seatId, action) => {
        try {
            await axios.post('http://localhost:5000/api/seats/block', {
                flightId: selectedFlight.id,
                seatNumber: seatId,
                action: action // 'block' or 'release'
            });
            fetchSeatData();
        } catch (err) {
            alert('Failed to update seat status');
        }
    };

    const handleAssignPax = async (paxId) => {
        if (!selectedSeat || selectedSeat.status !== 'available') {
            alert('Please select an available seat first');
            return;
        }

        const pax = unassignedPax.find(p => p.passenger_id === paxId);
        try {
            await axios.post('http://localhost:5000/api/seats/assign', {
                flightId: selectedFlight.id,
                passengerId: paxId,
                seatNumber: selectedSeat.id,
                classType: selectedSeat.class
            });
            setSelectedSeat(null);
            fetchSeatData();
        } catch (err) {
            alert('Failed to assign passenger');
        }
    };

    const stats = {
        total: seats.length,
        assigned: seats.filter(s => s.status === 'assigned').length,
        available: seats.filter(s => s.status === 'available').length,
        blocked: seats.filter(s => s.status === 'blocked').length
    };

    const filteredSeats = seats.map(s => ({
        ...s,
        isHighlighted: filterStatus === null || s.status === filterStatus
    }));

    if (loading) return <div className="premium-seat-assignment">Loading Mission Manifest...</div>;
    if (!selectedFlight && !loading) return <div className="premium-seat-assignment">No active flights found for configuration.</div>;

    return (
        <div className="premium-seat-assignment">
            <header className="seat-header">
                <div className="seat-title">
                    <h1>Cabin Configuration</h1>
                    <p>Strategic seat management for Mission {selectedFlight?.flight_no}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="terminal-selector" style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.5rem 1rem', borderRadius: '0.75rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Plane size={18} color="#3b82f6" />
                        <select
                            value={selectedFlight?.id}
                            onChange={e => {
                                const flight = flights.find(f => f.id === parseInt(e.target.value));
                                setSelectedFlight(flight);
                                setSelectedSeat(null);
                            }}
                            style={{ border: 'none', fontWeight: 700, outline: 'none' }}
                        >
                            {flights.map(f => <option key={f.id} value={f.id}>{f.flight_no} • {f.destination || f.route}</option>)}
                        </select>
                    </div>
                    <button className="btn btn-primary" style={{ borderRadius: '0.75rem' }}><Save size={18} /> Seal Manifest</button>
                </div>
            </header>

            <div className="cabin-designer-grid">
                <div className="cabin-card">
                    <div className="airplane-fuselage">
                        <div className="cockpit-view">FLIGHT DECK</div>
                        <div className="cabin-aisle">
                            {filteredSeats.map((seat, i) => (
                                <React.Fragment key={seat.id}>
                                    <motion.div
                                        className={`seat-node ${seat.status} ${selectedSeat?.id === seat.id ? 'selected' : ''} ${!seat.isHighlighted ? 'dimmed' : ''}`}
                                        onClick={() => setSelectedSeat(seat)}
                                        whileHover={{ scale: 1.15 }}
                                        style={{ opacity: seat.isHighlighted ? 1 : 0.2 }}
                                    >
                                        {seat.label}
                                    </motion.div>
                                    {i % 6 === 2 && <div className="aisle-space"><div className="aisle-line"></div></div>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    <div className="cabin-legend">
                        <div className={`legend-item ${filterStatus === 'selected' ? 'active' : ''}`} onClick={() => setFilterStatus(filterStatus === 'selected' ? null : 'selected')}>
                            <div className="legend-swatch" style={{ background: '#3b82f6' }}></div> Selected
                        </div>
                        <div className={`legend-item ${filterStatus === 'assigned' ? 'active' : ''}`} onClick={() => setFilterStatus(filterStatus === 'assigned' ? null : 'assigned')}>
                            <div className="legend-swatch" style={{ background: '#eff6ff', border: '1px solid #3b82f6' }}></div> Assigned
                        </div>
                        <div className={`legend-item ${filterStatus === 'available' ? 'active' : ''}`} onClick={() => setFilterStatus(filterStatus === 'available' ? null : 'available')}>
                            <div className="legend-swatch" style={{ background: 'white', border: '1px solid #e2e8f0' }}></div> Available
                        </div>
                        <div className={`legend-item ${filterStatus === 'blocked' ? 'active' : ''}`} onClick={() => setFilterStatus(filterStatus === 'blocked' ? null : 'blocked')}>
                            <div className="legend-swatch" style={{ background: '#f1f5f9', border: '1px dashed #94a3b8' }}></div> Blocked
                        </div>
                    </div>
                </div>

                <div className="manifest-panel">
                    <div className="manifest-card">
                        <h3><Users size={20} color="#3b82f6" /> Load Statistics</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>OCCUPANCY</span>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{Math.round((stats.assigned / stats.total) * 100)}%</div>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '1rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>AVAILABLE</span>
                                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.available}</div>
                            </div>
                        </div>
                    </div>

                    <div className="manifest-card">
                        <h3><UserPlus size={20} color="#10b981" /> Standby Manifest</h3>
                        <div style={{ position: 'relative', marginBottom: '1rem' }}>
                            <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} size={16} />
                            <input
                                placeholder="Search unassigned..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.25rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}
                            />
                        </div>
                        <div className="pax-list">
                            {unassignedPax
                                .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                .map(p => (
                                    <div
                                        key={p.passenger_id}
                                        className={`pax-item unassigned ${selectedSeat?.status === 'available' ? 'interactive' : ''}`}
                                        onClick={() => handleAssignPax(p.passenger_id)}
                                        style={{ cursor: selectedSeat?.status === 'available' ? 'pointer' : 'default' }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 700 }}>{p.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.class} Class • #{p.passenger_id}</div>
                                        </div>
                                        <ChevronRight size={18} color={selectedSeat?.status === 'available' ? '#10b981' : '#3b82f6'} />
                                    </div>
                                ))}
                        </div>
                    </div>

                    <div className="manifest-card" style={{ background: '#1e293b', color: 'white' }}>
                        <h3 style={{ color: '#3b82f6' }}><Info size={20} /> Selection Intelligence</h3>
                        {selectedSeat ? (
                            <div>
                                <div style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>{selectedSeat.label}</div>
                                <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px' }}>{selectedSeat.class} Class</span>
                                    <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px' }}>{selectedSeat.status.toUpperCase()}</span>
                                </div>
                                <button
                                    className="btn btn-primary"
                                    style={{ width: '100%', borderRadius: '0.75rem', background: selectedSeat.status === 'blocked' ? '#64748b' : '' }}
                                    onClick={() => {
                                        if (selectedSeat.status === 'available') handleSeatAction(selectedSeat.id, 'block');
                                        else if (selectedSeat.status === 'blocked') handleSeatAction(selectedSeat.id, 'release');
                                    }}
                                >
                                    {selectedSeat.status === 'available' ? 'Assign To Standby' : (selectedSeat.status === 'blocked' ? 'Release Seat' : 'Occupied')}
                                </button>
                            </div>
                        ) : (
                            <p style={{ opacity: 0.5, fontSize: '0.9rem' }}>Select a node in the fuselage to see seat specifications and bios.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SeatAssignmentDashboard;
