import React, { useState } from 'react';
import {
    Users, UserCheck, UserX, Clock, Search, Download, Filter,
    Briefcase, ArrowRight, MoreHorizontal, User
} from 'lucide-react';
import {
    PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import ConfirmationModal from '../components/ConfirmationModal';

const PassengerReportsView = () => {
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
        total: 12450,
        checkedIn: 9850,
        pending: 2100,
        noShow: 500
    };

    const statusDistData = [
        { name: 'Checked In', value: 9850, color: '#10b981' }, // Green
        { name: 'Pending', value: 2100, color: '#f59e0b' },    // Orange
        { name: 'No Show', value: 500, color: '#ef4444' },     // Red
    ];

    const paxTrendData = [
        { day: 'Mon', pax: 10500 },
        { day: 'Tue', pax: 11200 },
        { day: 'Wed', pax: 10800 },
        { day: 'Thu', pax: 12100 },
        { day: 'Fri', pax: 13500 },
        { day: 'Sat', pax: 14200 },
        { day: 'Sun', pax: 12450 }, // Today
    ];

    const topRoutesData = [
        { route: 'JFK -> LHR', pax: 2450 },
        { route: 'LHR -> DXB', pax: 1980 },
        { route: 'DXB -> SIN', pax: 1650 },
        { route: 'SIN -> SYD', pax: 1420 },
        { route: 'FRA -> JFK', pax: 1100 },
    ];

    const passengerTableData = [
        { id: 'BK-78901', name: 'Sarah Connor', flight: 'FL-203', route: 'LHR -> DXB', seat: '12A', class: 'Business', status: 'Checked In', baggage: '2 Bags (45kg)' },
        { id: 'BK-78902', name: 'John Smith', flight: 'FL-101', route: 'JFK -> LHR', seat: '24C', class: 'Economy', status: 'Pending', baggage: '-' },
        { id: 'BK-78903', name: 'Emily Blunt', flight: 'FL-405', route: 'DXB -> SIN', seat: '04F', class: 'First', status: 'Checked In', baggage: '1 Bag (15kg)' },
        { id: 'BK-78904', name: 'Michael Bay', flight: 'FL-203', route: 'LHR -> DXB', seat: '12B', class: 'Business', status: 'No Show', baggage: '-' },
        { id: 'BK-78905', name: 'Jessica Jones', flight: 'FL-112', route: 'CDG -> BER', seat: '18D', class: 'Economy', status: 'Checked In', baggage: '1 Bag (20kg)' },
        { id: 'BK-78906', name: 'Robert Stark', flight: 'FL-334', route: 'MIA -> BOG', seat: '08A', class: 'Eco Plus', status: 'Pending', baggage: '-' },
        { id: 'BK-78907', name: 'Bruce Wayne', flight: 'FL-101', route: 'JFK -> LHR', seat: '01A', class: 'First', status: 'Checked In', baggage: 'Hand Only' },
        { id: 'BK-78908', name: 'Clark Kent', flight: 'FL-405', route: 'DXB -> SIN', seat: '33K', class: 'Economy', status: 'Checked In', baggage: '2 Bags (30kg)' },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('Today');

    const filteredPassengers = passengerTableData.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.flight.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Checked In': return { bg: '#dcfce7', color: '#166534', icon: <UserCheck size={14} /> };
            case 'Pending': return { bg: '#fff7ed', color: '#c2410c', icon: <Clock size={14} /> };
            case 'No Show': return { bg: '#fee2e2', color: '#991b1b', icon: <UserX size={14} /> };
            default: return { bg: '#f3f4f6', color: '#374151' };
        }
    };

    return (
        <div className="passenger-reports-view">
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
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Passenger, Flight, or Booking ID..."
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
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Passengers</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: 'var(--text-main)' }}>{summaryData.total.toLocaleString()}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '10px', color: '#3b82f6' }}><Users size={24} /></div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Checked In</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#166534' }}>{summaryData.checkedIn.toLocaleString()}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '10px', color: '#166534' }}><UserCheck size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#166534' }}>79% of total</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Pending</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#c2410c' }}>{summaryData.pending.toLocaleString()}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fff7ed', borderRadius: '10px', color: '#f97316' }}><Clock size={24} /></div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>No Shows</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#991b1b' }}>{summaryData.noShow}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fee2e2', borderRadius: '10px', color: '#991b1b' }}><UserX size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#991b1b' }}>~4% rate</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Status Distribution */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Check-in Status</h3>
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

                {/* Pax Trends */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Passenger Traffic (Daily)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={paxTrendData}>
                            <defs>
                                <linearGradient id="colorPax" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Area type="monotone" dataKey="pax" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPax)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Routes */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Top Routes by Passenger Count</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart layout="vertical" data={topRoutesData} margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="route" type="category" width={80} axisLine={false} tickLine={false} style={{ fontSize: '0.8rem' }} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="pax" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Passenger Details</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>PASSENGER</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>BOOKING / FLIGHT</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ROUTE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>SEAT / CLASS</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>CHECK-IN STATUS</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>BAGGAGE</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPassengers.map((p) => {
                                const statusStyle = getStatusStyle(p.status);
                                return (
                                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ background: '#f1f5f9', padding: '6px', borderRadius: '50%' }}><User size={16} color="#64748b" /></div>
                                                {p.name}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{p.id}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.flight}</div>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                                            {p.route}
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.seat}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.class}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                padding: '4px 10px', borderRadius: '6px',
                                                fontSize: '0.8rem', fontWeight: 700,
                                                background: statusStyle.bg, color: statusStyle.color
                                            }}>
                                                {statusStyle.icon} {p.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Briefcase size={14} color="var(--text-muted)" />
                                                {p.baggage}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-buttons-central">
                                                <button
                                                    className="btn-icon-premium view"
                                                    data-tooltip="View Full Profile"
                                                    onClick={() => showOperationalFeedback('info', 'Secure Profile Access', `Retrieving full travel history and passenger profile for ${p.name}...`)}
                                                >
                                                    <User size={16} />
                                                </button>
                                                <button
                                                    className="btn-icon-premium edit"
                                                    data-tooltip="Manage Itinerary"
                                                    onClick={() => showOperationalFeedback('info', 'Itinerary Management', `Opening routing and re-accommodation module for ${p.name}...`)}
                                                >
                                                    <ArrowRight size={16} />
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

export default PassengerReportsView;
