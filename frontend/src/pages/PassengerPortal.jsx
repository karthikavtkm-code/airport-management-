import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    User, Search, MapPin, Calendar, Clock, Bell, LogOut, Ticket,
    CreditCard, ChevronRight, Navigation, Bus, Plane, QrCode,
    Download, Printer, XCircle, Check, Armchair, Filter, ArrowRight, Coffee
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../context/SocketContext';
import { useNotification } from '../context/NotificationContext';
const PassengerPortal = ({ initialTab = 'dashboard', initialBookingStep = 'search' }) => {
    const [activeTab, setActiveTab] = useState(initialTab); // dashboard | booking | tickets | boarding-pass
    const [bookingStep, setBookingStep] = useState(initialBookingStep); // search -> results -> seats -> details -> payment -> confirmation

    React.useEffect(() => {
        if (initialTab) setActiveTab(initialTab);
        if (initialBookingStep) setBookingStep(initialBookingStep);
    }, [initialTab, initialBookingStep]);

    const [selectedFlight, setSelectedFlight] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [showBoardingPass, setShowBoardingPass] = useState(null);
    const { subscribe } = useSocket();
    const { info, error, warning, success } = useNotification();
    const { user } = useAuth();
    const [liveNotifications, setLiveNotifications] = useState([]);

    const [tickets, setTickets] = useState([]);
    const [availableFlights, setAvailableFlights] = useState([]);
    const [loadingFlights, setLoadingFlights] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, type: 'info', message: 'Gate change for FL-202 to Gate B4', time: '10m ago' },
        { id: 2, type: 'delay', message: 'Flight FL-405 delayed by 20 mins', time: '25m ago' }
    ]);

    // Fetch Bookings
    useEffect(() => {
        if (activeTab === 'tickets') {
            fetchBookings();
        }
    }, [activeTab]);

    const fetchBookings = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/bookings/my');
            const data = res.data.map(b => {
                const isLounge = b.booking_type === 'lounge';
                const isTransport = b.booking_type === 'shuttle' || b.booking_type === 'transport';

                let typeLabel = 'flight';
                if (isLounge) typeLabel = 'lounge';
                if (isTransport) typeLabel = 'transport';

                return {
                    id: b.booking_reference,
                    type: typeLabel,
                    flight: isLounge ? `${b.special_requests || 'Lounge'}` : (isTransport ? (b.special_requests || 'Ground Transport') : (b.flight_no || 'FL-XXX')),
                    route: isLounge ? 'Terminal Services' : (isTransport ? `${b.origin || 'Terminal'} → ${b.destination}` : (b.origin && b.destination ? `${b.origin} → ${b.destination}` : b.route || 'Unknown Route')),
                    date: b.booking_date ? new Date(b.booking_date).toLocaleDateString() : 'TBD',
                    time: b.booking_time || 'TBD',
                    seat: (isLounge || isTransport) ? 'General' : `${b.travel_class || 'Economy'} - ${b.seat_preference || 'Auto'}`,
                    status: b.status.charAt(0).toUpperCase() + b.status.slice(1),
                    passenger: b.passenger_name || (user ? user.name : 'Passenger'),
                    raw: b
                };
            });
            setTickets(data);
        } catch (err) {
            console.error("Failed to fetch bookings:", err);
            error("Could not load your tickets.");
        }
    };

    // WebSocket Real-time Listeners
    React.useEffect(() => {
        const cleanup1 = subscribe('flight_updated', (data) => {
            if (data.status === 'Delayed') {
                const msg = `Flight ${data.flight_no} is delayed. New Gate: ${data.gate || 'TBD'}`;
                setLiveNotifications(prev => [{ id: Date.now(), type: 'delay', message: msg, time: 'Now' }, ...prev]);
                warning(msg);
            } else {
                info(`Flight ${data.flight_no} update: ${data.status}`);
            }
        });

        const cleanup2 = subscribe('system_alert', (data) => {
            error(`[SYSTEM ALERT] ${data.message}`);
        });

        const cleanup3 = subscribe('user_booking_update', (data) => {
            if (user && data.userId === user.id) {
                if (activeTab === 'tickets') {
                    fetchBookings();
                }
                if (data.action === 'created') info("Data Sync: New booking confirmed.");
                if (data.action === 'cancelled') warning(`Data Sync: Booking ${data.bookingRef} cancelled.`);
            }
        });

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
        };
    }, [subscribe, info, error, warning, user, activeTab]);

    const handleDownload = async (refId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios({
                url: `http://localhost:5000/api/tickets/download/${refId}`,
                method: 'GET',
                responseType: 'blob', // Important for PDF
                headers: { Authorization: `Bearer ${token}` }
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Ticket_${refId}.pdf`);
            document.body.appendChild(link);
            link.click();

            // Clean up
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

            success("Ticket downloaded successfully!");
        } catch (err) {
            console.error("Download error:", err);
            error("Failed to download ticket.");
        }
    };

    // --- Mock Data ---
    // Fetch Available Flights
    useEffect(() => {
        if (activeTab === 'booking' && bookingStep === 'search') {
            fetchAvailableFlights();
        }
    }, [activeTab, bookingStep]);

    const fetchAvailableFlights = async () => {
        setLoadingFlights(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/flights', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Filter only scheduled or on-time flights
            const active = res.data.filter(f =>
                ['Scheduled', 'On Time', 'Boarding'].includes(f.status)
            );
            setAvailableFlights(active);
        } catch (err) {
            console.error("Failed to fetch flights:", err);
            error("Could not load flight schedules.");
        } finally {
            setLoadingFlights(false);
        }
    };



    // Seat Map Mock (6 rows, 4 cols)
    const seatMap = Array.from({ length: 24 }, (_, i) => ({
        id: `S${i + 1} `,
        number: `${Math.floor(i / 4) + 1}${String.fromCharCode(65 + (i % 4))} `, // 1A, 1B, 1C, 1D...
        price: i < 4 ? 150 : 50, // Front row expensive
        type: i < 4 ? 'Business' : 'Economy',
        status: [2, 5, 8, 15].includes(i) ? 'booked' : 'available'
    }));

    const handleBookNow = (flight) => {
        setSelectedFlight(flight);
        setBookingStep('seats');
    };

    const toggleSeat = (seat) => {
        if (seat.status === 'booked') return;
        if (selectedSeats.find(s => s.id === seat.id)) {
            setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
        } else {
            setSelectedSeats([...selectedSeats, seat]);
        }
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif", paddingBottom: '2rem' }}>

            {/* Header */}
            <header style={{ background: 'white', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{user?.name?.charAt(0) || 'U'}</div>
                    <div>
                        <h4 style={{ margin: 0 }}>{user?.name || 'Passenger'}</h4>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Passenger Portal</span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '2rem' }}>
                    <nav style={{ display: 'flex', gap: '1rem' }}>
                        {['dashboard', 'booking', 'tickets', 'boarding-pass'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                style={{
                                    padding: '0.5rem 0', borderBottom: activeTab === tab ? '2px solid #3b82f6' : '2px solid transparent',
                                    background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none',
                                    color: activeTab === tab ? '#3b82f6' : '#64748b', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize'
                                }}
                            >
                                {tab.replace('-', ' ')}
                            </button>
                        ))}
                    </nav>
                </div>
                <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #e2e8f0', padding: '0.5rem 1rem', borderRadius: '8px', color: '#64748b' }}>
                    <LogOut size={16} /> Logout
                </button>
            </header>

            {/* Content Body */}
            <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>

                {/* --- DASHBOARD TAB --- */}
                {activeTab === 'dashboard' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <h2 style={{ margin: '0 0 1.5rem 0' }}>Welcome back, {user?.name?.split(' ')[0] || 'Traveler'}!</h2>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <button onClick={() => { setActiveTab('booking'); setBookingStep('search'); }} style={{ flex: 1, padding: '1.5rem', background: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    <div style={{ background: '#3b82f6', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'white' }}><Search size={20} /></div>
                                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e3a8a' }}>Book a Flight</h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#60a5fa' }}>Find best prices</p>
                                </button>
                                <button onClick={() => setActiveTab('tickets')} style={{ flex: 1, padding: '1.5rem', background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    <div style={{ background: '#22c55e', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'white' }}><Ticket size={20} /></div>
                                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#14532d' }}>My Tickets</h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#4ade80' }}>View confirmed trips</p>
                                </button>
                                <button onClick={() => setActiveTab('boarding-pass')} style={{ flex: 1, padding: '1.5rem', background: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '12px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    <div style={{ background: '#f97316', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'white' }}><QrCode size={20} /></div>
                                    <h3 style={{ margin: '0 0 0.5rem 0', color: '#7c2d12' }}>Boarding Pass</h3>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#fdba74' }}>Web Check-in</p>
                                </button>
                            </div>
                        </div>

                        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '8px' }}><Bell size={18} /> Notifications</h3>
                            {[...liveNotifications, ...notifications].slice(0, 5).map(n => (
                                <div key={n.id} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ fontWeight: 600, color: n.type === 'delay' ? '#ef4444' : '#d97706' }}>{n.message}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>{n.time}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}


                {/* --- BOOKING DASHBOARD --- */}
                {activeTab === 'booking' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

                        {/* Step 1: Search & Results */}
                        {bookingStep === 'search' && (
                            <>
                                <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>From</label>
                                            <input type="text" placeholder="Origin" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>To</label>
                                            <input type="text" placeholder="Destination" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>Date</label>
                                            <input type="date" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>Class</label>
                                            <select style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                                <option>Any</option>
                                                <option>Economy</option>
                                                <option>Business</option>
                                            </select>
                                        </div>
                                        <button style={{ padding: '0.8rem 2rem', background: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Search Flights</button>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {loadingFlights ? (
                                        <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Searching for available flights...</div>
                                    ) : availableFlights.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: '16px', color: '#64748b' }}>No flights available for booking at the moment.</div>
                                    ) : (
                                        availableFlights.map(f => (
                                            <div key={f.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                                    <div style={{ width: '60px', height: '60px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plane color="#3b82f6" size={32} /></div>
                                                    <div>
                                                        <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b' }}>
                                                            {new Date(f.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            <ArrowRight size={16} style={{ margin: '0 8px' }} />
                                                            {new Date(f.arrival_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                        <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{f.aircraft} • {f.flight_no} • Gate {f.gate || 'TBD'}</div>
                                                        <div style={{ color: '#1e3a8a', fontWeight: 600, marginTop: '4px' }}>{f.route}</div>
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534' }}>$350</div>
                                                    <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '8px' }}>Available</div>
                                                    <button onClick={() => handleBookNow(f)} style={{ padding: '0.6rem 2rem', background: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Book Now</button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </>
                        )}

                        {/* Step 2: Seat Selection (Seat Assignment Dashboard) */}
                        {bookingStep === 'seats' && selectedFlight && (
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                                <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                                    <h3 style={{ margin: '0 0 1.5rem 0' }}>Select Seats for {selectedFlight.flight_no}</h3>

                                    {/* Seat Legend */}
                                    <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', justifyContent: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '24px', height: '24px', background: '#e2e8f0', borderRadius: '4px' }}></div> Available</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '24px', height: '24px', background: '#3b82f6', borderRadius: '4px' }}></div> Selected</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><div style={{ width: '24px', height: '24px', background: '#94a3b8', borderRadius: '4px', opacity: 0.5 }}></div> Booked</div>
                                    </div>

                                    {/* Seat Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', maxWidth: '300px', margin: '0 auto' }}>
                                        {seatMap.map(seat => (
                                            <button
                                                key={seat.id}
                                                disabled={seat.status === 'booked'}
                                                onClick={() => toggleSeat(seat)}
                                                style={{
                                                    height: '50px', borderRadius: '8px', border: 'none', cursor: seat.status === 'booked' ? 'not-allowed' : 'pointer',
                                                    background: seat.status === 'booked' ? '#cbd5e1' : selectedSeats.find(s => s.id === seat.id) ? '#3b82f6' : '#f1f5f9',
                                                    color: selectedSeats.find(s => s.id === seat.id) ? 'white' : '#475569', fontWeight: 600,
                                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem'
                                                }}
                                            >
                                                {seat.number}
                                                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>${seat.price}</span>
                                            </button>
                                        ))}
                                    </div>
                                    <div style={{ textAlign: 'center', marginTop: '1rem', color: '#94a3b8', fontSize: '0.8rem' }}>FRONT OF AIRCRAFT</div>
                                </div>

                                {/* Booking Summary Side Panel */}
                                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', height: 'fit-content' }}>
                                    <h3 style={{ marginTop: 0 }}>Trip Summary</h3>
                                    <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedFlight.route}</div>
                                        <div style={{ color: '#64748b' }}>{selectedFlight.aircraft} • {selectedFlight.flight_no}</div>
                                    </div>
                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ color: '#64748b' }}>Base Fare</span>
                                            <span>${selectedFlight.price}</span>
                                        </div>
                                        {selectedSeats.map(s => (
                                            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                                <span style={{ color: '#64748b' }}>Seat {s.number} ({s.type})</span>
                                                <span>+${s.price}</span>
                                            </div>
                                        ))}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px dashed #e2e8f0', fontWeight: 700, fontSize: '1.2rem' }}>
                                            <span>Total</span>
                                            <span>${selectedFlight.price + selectedSeats.reduce((acc, s) => acc + s.price, 0)}</span>
                                        </div>
                                    </div>
                                    <button
                                        disabled={selectedSeats.length === 0 || loading}
                                        onClick={async () => {
                                            setLoading(true);
                                            try {
                                                const token = localStorage.getItem('token');
                                                await axios.post('http://localhost:5000/api/bookings', {
                                                    bookingType: 'flight',
                                                    flightId: selectedFlight.id,
                                                    passengers: selectedSeats.length,
                                                    seatPreference: selectedSeats.map(s => s.number).join(', '),
                                                    bookingDate: new Date().toISOString().split('T')[0]
                                                }, {
                                                    headers: { Authorization: `Bearer ${token}` }
                                                });
                                                setBookingStep('payment');
                                                success("Flight booked successfully!");
                                            } catch (err) {
                                                console.error("Booking error:", err);
                                                error("Failed to process booking. Please try again.");
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        style={{ width: '100%', padding: '1rem', background: selectedSeats.length === 0 ? '#94a3b8' : '#16a34a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: selectedSeats.length === 0 ? 'not-allowed' : 'pointer' }}
                                    >
                                        {loading ? "Processing..." : "Proceed to Payment"}
                                    </button>
                                    <button onClick={() => setBookingStep('search')} style={{ width: '100%', padding: '0.8rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginTop: '0.5rem' }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Payment (Simplified) */}
                        {bookingStep === 'payment' && (
                            <div style={{ maxWidth: '500px', margin: '2rem auto', background: 'white', padding: '2rem', borderRadius: '16px', textAlign: 'center' }}>
                                <Check size={64} color="#16a34a" style={{ marginBottom: '1rem' }} />
                                <h2>Payment Successful!</h2>
                                <p style={{ color: '#64748b', marginBottom: '2rem' }}>You have successfully booked {selectedSeats.length} seat(s) for {selectedFlight.flight_no}.</p>
                                <button onClick={() => { setBookingStep('search'); setActiveTab('tickets'); }} style={{ padding: '0.8rem 2rem', background: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: 'pointer' }}>View My Tickets</button>
                            </div>
                        )}
                    </motion.div>
                )}


                {/* --- TICKETS DASHBOARD --- */}
                {activeTab === 'tickets' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
                            {tickets.map(ticket => (
                                <div key={ticket.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ padding: '1.5rem', borderBottom: '2px dashed #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
                                                {ticket.type === 'lounge' ? <Coffee size={20} color="#8b5cf6" /> : (ticket.type === 'transport' ? <Bus size={20} color="#10b981" /> : <Plane size={20} color="#3b82f6" />)}
                                                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e293b' }}>{ticket.route}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '1rem', color: '#64748b', fontSize: '0.9rem' }}>
                                                <span><Calendar size={14} style={{ marginRight: '4px', verticalAlign: '-2px' }} /> {ticket.date}</span>
                                                <span><Clock size={14} style={{ marginRight: '4px', verticalAlign: '-2px' }} /> {ticket.time}</span>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 700 }}>{ticket.flight}</div>
                                            <span style={{ background: ticket.status === 'Confirmed' ? '#dcfce7' : ticket.status === 'Cancelled' ? '#fee2e2' : '#f1f5f9', color: ticket.status === 'Confirmed' ? '#166534' : ticket.status === 'Cancelled' ? '#991b1b' : '#334155', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>{ticket.status}</span>
                                        </div>
                                    </div>
                                    <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', gap: '2rem' }}>
                                            <div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Passenger</div>
                                                <div style={{ fontWeight: 600 }}>{ticket.passenger}</div>
                                            </div>
                                            {ticket.type === 'flight' && (
                                                <div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Seat</div>
                                                    <div style={{ fontWeight: 600 }}>{ticket.seat}</div>
                                                </div>
                                            )}
                                            <div>
                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase' }}>Ref ID</div>
                                                <div style={{ fontWeight: 600 }}>{ticket.id}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {ticket.status === 'Confirmed' && (
                                                <>
                                                    {ticket.type === 'flight' && (
                                                        <button onClick={() => setShowBoardingPass(ticket)} style={{ padding: '0.5rem 1rem', background: 'white', border: '1px solid #dbeafe', color: '#3b82f6', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}><QrCode size={16} /> Pass</button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDownload(ticket.id)}
                                                        style={{ padding: '0.5rem 1rem', background: 'white', border: '1px solid #dbeafe', color: '#3b82f6', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                                                    >
                                                        <Download size={16} /> Download
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}


                {/* --- BOARDING PASS DASHBOARD --- */}
                {(activeTab === 'boarding-pass' || showBoardingPass) && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
                        <div style={{ background: 'white', width: '100%', maxWidth: '380px', borderRadius: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                            {/* Top Color Bar */}
                            <div style={{ background: '#3b82f6', height: '12px' }}></div>

                            <div style={{ padding: '2rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                    <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Boarding Pass</h2>
                                    <Plane color="#3b82f6" size={28} />
                                </div>

                                <div style={{ marginBottom: '2rem' }}>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '4px' }}>Passenger</div>
                                    <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>John Doe</div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Flight</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>FL-203</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.9rem', color: '#64748b' }}>Date</div>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>25 Mar</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px' }}>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3b82f6' }}>JFK</div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>New York</div>
                                    </div>
                                    <div style={{ color: '#cbd5e1' }}><ArrowRight size={24} /></div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3b82f6' }}>LHR</div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>London</div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2rem', textAlign: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Boarding</div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>07:15</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Gate</div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>B4</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Seat</div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>12A</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                                    <div style={{ padding: '10px', background: 'white', borderRadius: '12px' }}>
                                        <QrCode size={160} />
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
                                    Ticket ID: TKT-9921
                                </div>
                            </div>

                            {/* Tear-off Effect */}
                            <div style={{ position: 'relative', height: '20px', background: '#f1f5f9', borderTop: '2px dashed #cbd5e1' }}>
                                <div style={{ position: 'absolute', left: '-10px', top: '-10px', width: '20px', height: '20px', borderRadius: '50%', background: '#f8fafc' }}></div>
                                <div style={{ position: 'absolute', right: '-10px', top: '-10px', width: '20px', height: '20px', borderRadius: '50%', background: '#f8fafc' }}></div>
                            </div>

                            <div style={{ padding: '1rem', textAlign: 'center', background: '#f1f5f9' }}>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Gate closes 15 minutes before departure.</p>
                            </div>
                        </div>
                        {showBoardingPass && <button onClick={() => setShowBoardingPass(null)} style={{ position: 'absolute', top: '100px', right: '20%', background: 'white', padding: '1rem', borderRadius: '50%', border: 'none', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}><XCircle size={24} /></button>}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default PassengerPortal;
