import React, { useState } from 'react';
import {
    Plane, Clock, AlertTriangle, XCircle, Calendar, Search, Download, Filter,
    MapPin, Users, ArrowRight, MoreHorizontal
} from 'lucide-react';
import {
    PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import ConfirmationModal from '../components/ConfirmationModal';

const FlightReportsView = () => {
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: 'info', title: '', message: '' });

    const showOperationalFeedback = (type, title, message) => {
        setConfirmModal({
            isOpen: true,
            type,
            title,
            message
        });
    };
    // --- Mock Data ---
    const summaryData = {
        total: 142,
        onTime: 115,
        delayed: 24,
        cancelled: 3
    };

    const statusDistData = [
        { name: 'On Time', value: 115, color: '#10b981' },
        { name: 'Delayed', value: 24, color: '#f59e0b' },
        { name: 'Cancelled', value: 3, color: '#94a3b8' }, // Grey for cancelled
        { name: 'Diverted', value: 0, color: '#6366f1' }
    ];

    const delayTrendData = [
        { day: 'Mon', delays: 12 },
        { day: 'Tue', delays: 8 },
        { day: 'Wed', delays: 15 },
        { day: 'Thu', delays: 22 }, // Spike
        { day: 'Fri', delays: 18 },
        { day: 'Sat', delays: 10 },
        { day: 'Sun', delays: 8 },
    ];

    const topDelayedRoutes = [
        { route: 'JFK -> LHR', count: 12 },
        { route: 'LHR -> DXB', count: 8 },
        { route: 'DXB -> SIN', count: 7 },
        { route: 'SIN -> SYD', count: 5 },
        { route: 'LAX -> NRT', count: 4 },
    ];

    const flightTableData = [
        { id: 'FL-101', airline: 'AeroLink', aircraft: 'B787-9', from: 'New York (JFK)', to: 'London (LHR)', schedDep: '08:00', actDep: '08:05', schedArr: '20:00', actArr: '20:05', status: 'On Time', gate: 'A4', pax: 240, checkIn: 238, noShow: 2, delayReason: '-', delayDur: '-' },
        { id: 'FL-203', airline: 'AeroLink', aircraft: 'A350-900', from: 'London (LHR)', to: 'Dubai (DXB)', schedDep: '10:30', actDep: '12:45', schedArr: '20:30', actArr: '22:45', status: 'Delayed', gate: 'B12', pax: 280, checkIn: 280, noShow: 0, delayReason: 'Technical', delayDur: '2h 15m' },
        { id: 'FL-405', airline: 'GlobalAir', aircraft: 'B777-300', from: 'Dubai (DXB)', to: 'Singapore (SIN)', schedDep: '14:00', actDep: '14:10', schedArr: '01:30', actArr: '01:40', status: 'On Time', gate: 'C3', pax: 310, checkIn: 305, noShow: 5, delayReason: '-', delayDur: '-' },
        { id: 'FL-112', airline: 'SkyWays', aircraft: 'A320neo', from: 'Paris (CDG)', to: 'Berlin (BER)', schedDep: '09:15', actDep: '-', schedArr: '11:00', actArr: '-', status: 'Cancelled', gate: 'D1', pax: 150, checkIn: 148, noShow: 2, delayReason: 'Weather', delayDur: '-' },
        { id: 'FL-334', airline: 'AeroLink', aircraft: 'B737-MAX', from: 'Miami (MIA)', to: 'Bogota (BOG)', schedDep: '16:45', actDep: '17:15', schedArr: '20:30', actArr: '21:00', status: 'Delayed', gate: 'E5', pax: 180, checkIn: 175, noShow: 5, delayReason: 'Late Inbound', delayDur: '30m' },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('Today');

    const filteredFlights = flightTableData.filter(f =>
        f.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.airline.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusStyle = (status) => {
        switch (status) {
            case 'On Time': return { bg: '#dcfce7', color: '#166534', icon: <Clock size={14} /> };
            case 'Delayed': return { bg: '#fee2e2', color: '#991b1b', icon: <AlertTriangle size={14} /> };
            case 'Cancelled': return { bg: '#f1f5f9', color: '#475569', icon: <XCircle size={14} /> };
            case 'Diverted': return { bg: '#e0e7ff', color: '#3730a3', icon: <MapPin size={14} /> };
            default: return { bg: '#f3f4f6', color: '#374151' };
        }
    };

    return (
        <div className="flight-reports-view">
            {/* Filters & Actions Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', background: 'white', padding: '1rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['Today', 'This Week', 'This Month'].map(range => (
                        <button
                            key={range}
                            onClick={() => setDateFilter(range)}
                            style={{
                                padding: '0.6rem 1rem',
                                border: dateFilter === range ? 'none' : '1px solid var(--border-light)',
                                background: dateFilter === range ? 'var(--primary)' : 'transparent',
                                color: dateFilter === range ? 'white' : 'var(--text-muted)',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                transition: 'all 0.2s'
                            }}
                        >
                            {range}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '250px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Flight No. or Airline..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '0.6rem 1rem 0.6rem 2.2rem', borderRadius: '8px', border: '1px solid var(--border-light)', outline: 'none' }}
                        />
                    </div>
                    <button className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', border: '1px solid var(--border-light)', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-main)' }}>
                        <Download size={18} /> Export
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Flights</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: 'var(--text-main)' }}>{summaryData.total}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '10px', color: '#3b82f6' }}><Plane size={24} /></div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>On-Time</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#166534' }}>{summaryData.onTime}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '10px', color: '#166534' }}><Clock size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#166534' }}>+2.5% vs last week</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Delayed</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#991b1b' }}>{summaryData.delayed}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fee2e2', borderRadius: '10px', color: '#991b1b' }}><AlertTriangle size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#991b1b' }}>Avg delay: 45m</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Cancelled</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#475569' }}>{summaryData.cancelled}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#f1f5f9', borderRadius: '10px', color: '#475569' }}><XCircle size={24} /></div>
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Status Distribution */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Flight Status Distribution</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={statusDistData}
                                cx="50%" cy="50%"
                                innerRadius={60} outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusDistData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Delay Trends */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Delay Trends (Daily)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={delayTrendData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Line type="monotone" dataKey="delays" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Delayed Routes */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Top 5 Delayed Routes</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart layout="vertical" data={topDelayedRoutes} margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="route" type="category" width={80} axisLine={false} tickLine={false} style={{ fontSize: '0.8rem' }} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="count" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Flight Operations Details</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>FLIGHT / AIRLINE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ROUTE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>SCHED / ACTUAL</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>STATUS</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>DELAY INFO</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>GATE</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>PAX (B/C/N)</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredFlights.map((flight) => {
                                const statusStyle = getStatusStyle(flight.status);
                                return (
                                    <tr key={flight.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{flight.id}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{flight.airline} • {flight.aircraft}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                                {flight.from.split('(')[0]} <ArrowRight size={14} /> {flight.to.split('(')[0]}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                <span style={{ color: 'var(--text-muted)' }}>Dep:</span> <b>{flight.schedDep}</b> <span style={{ color: 'var(--text-muted)' }}>({flight.actDep})</span>
                                            </div>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                <span style={{ color: 'var(--text-muted)' }}>Arr:</span> <b>{flight.schedArr}</b> <span style={{ color: 'var(--text-muted)' }}>({flight.actArr})</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                padding: '4px 10px', borderRadius: '6px',
                                                fontSize: '0.8rem', fontWeight: 700,
                                                background: statusStyle.bg, color: statusStyle.color
                                            }}>
                                                {statusStyle.icon} {flight.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {flight.status === 'Delayed' ? (
                                                <div style={{ color: '#991b1b', fontSize: '0.85rem' }}>
                                                    <div style={{ fontWeight: 700 }}>{flight.delayDur}</div>
                                                    <div style={{ fontSize: '0.75rem' }}>{flight.delayReason}</div>
                                                </div>
                                            ) : (
                                                <span style={{ color: 'var(--text-muted)' }}>-</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1rem', fontWeight: 600 }}>{flight.gate}</td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <div title="Booked / Checked-in / No-show" style={{ display: 'flex', justifyContent: 'center', gap: '8px', fontSize: '0.85rem' }}>
                                                <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{flight.pax}</span>/
                                                <span style={{ color: '#166534', fontWeight: 600 }}>{flight.checkIn}</span>/
                                                <span style={{ color: '#991b1b', fontWeight: 600 }}>{flight.noShow}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-buttons-central">
                                                <button
                                                    className="btn-icon-premium view"
                                                    data-tooltip="Track Flight"
                                                    onClick={() => showOperationalFeedback('info', 'Live Tracking Initialized', `Connection established. Synchronizing real-time telemetry data for flight ${flight.id}...`)}
                                                >
                                                    <Plane size={16} />
                                                </button>
                                                <button
                                                    className="btn-icon-premium edit"
                                                    data-tooltip="Audit Log"
                                                    onClick={() => showOperationalFeedback('info', 'Audit Access Granted', `Retrieving full operational record and security audit logs for ${flight.id}...`)}
                                                >
                                                    <Search size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            <ConfirmationModal
                {...confirmModal}
                onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                confirmLabel="Acknowledge"
            />
        </div>
    );
};

export default FlightReportsView;
