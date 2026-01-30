import React, { useState } from 'react';
import {
    AlertTriangle, Clock, Calendar, Search, Download, Filter,
    MapPin, ArrowRight, MoreHorizontal, AlertCircle, Info
} from 'lucide-react';
import {
    PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import ConfirmationModal from '../components/ConfirmationModal';

const DelayReportsView = () => {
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
        totalDelayed: 42,
        avgDelay: '45m',
        criticalDelays: 5, // > 2h
        topReason: 'Technical'
    };

    const reasonDistData = [
        { name: 'Technical', value: 15, color: '#ef4444' }, // Red
        { name: 'Weather', value: 12, color: '#f97316' },   // Orange
        { name: 'Late Inbound', value: 8, color: '#eab308' }, // Yellow
        { name: 'Crew', value: 4, color: '#3b82f6' },       // Blue
        { name: 'ATC', value: 3, color: '#64748b' }         // Grey
    ];

    const delayTrendData = [
        { day: 'Mon', avgDelay: 25 },
        { day: 'Tue', avgDelay: 15 },
        { day: 'Wed', avgDelay: 30 },
        { day: 'Thu', avgDelay: 65 }, // Spike
        { day: 'Fri', avgDelay: 45 },
        { day: 'Sat', avgDelay: 20 },
        { day: 'Sun', avgDelay: 35 },
    ];

    const topDelayedRoutes = [
        { route: 'JFK -> LHR', avgDelay: 55 },
        { route: 'LHR -> DXB', avgDelay: 48 },
        { route: 'DXB -> SIN', avgDelay: 42 },
        { route: 'SIN -> SYD', avgDelay: 35 },
        { route: 'EWR -> ORL', avgDelay: 30 },
    ];

    const delayTableData = [
        { id: 'FL-203', airline: 'AeroLink', route: 'LHR -> DXB', sched: '10:30', act: '12:45', duration: '2h 15m', reason: 'Technical', status: 'Critical' },
        { id: 'FL-405', airline: 'AeroLink', route: 'DXB -> SIN', sched: '14:00', act: '15:15', duration: '1h 15m', reason: 'Weather', status: 'Moderate' },
        { id: 'FL-334', airline: 'SkyWays', route: 'MIA -> BOG', sched: '16:45', act: '17:30', duration: '45m', reason: 'Late Inbound', status: 'Minor' },
        { id: 'FL-112', airline: 'GlobalAir', route: 'CDG -> BER', sched: '09:15', act: '11:30', duration: '2h 15m', reason: 'Technical', status: 'Critical' },
        { id: 'FL-889', airline: 'AeroLink', route: 'SIN -> SYD', sched: '20:00', act: '20:50', duration: '50m', reason: 'Crew', status: 'Minor' },
        { id: 'FL-556', airline: 'JetStream', route: 'JFK -> LAX', sched: '08:00', act: '10:15', duration: '2h 15m', reason: 'ATC', status: 'Critical' },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('Today');

    const filteredDelays = delayTableData.filter(d =>
        d.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.route.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusColor = (status) => {
        switch (status) {
            case 'Critical': return { bg: '#fee2e2', color: '#991b1b', text: '> 2h' };
            case 'Moderate': return { bg: '#ffedd5', color: '#c2410c', text: '1h - 2h' };
            case 'Minor': return { bg: '#fef9c3', color: '#854d0e', text: '< 1h' };
            default: return { bg: '#f1f5f9', color: '#475569', text: '-' };
        }
    };

    return (
        <div className="delay-reports-view">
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
                            placeholder="Search delayed flights..."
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
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Delayed</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#ef4444' }}>{summaryData.totalDelayed}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fee2e2', borderRadius: '10px', color: '#dc2626' }}><Clock size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#dc2626' }}>29.5% of total flights</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Avg. Duration</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#f59e0b' }}>{summaryData.avgDelay}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fff7ed', borderRadius: '10px', color: '#ea580c' }}><AlertTriangle size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#ea580c' }}>+5m vs last week</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Critical (&gt;2h)</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#991b1b' }}>{summaryData.criticalDelays}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fef2f2', borderRadius: '10px', color: '#991b1b' }}><AlertCircle size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#991b1b' }}>Requiring Action</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Top Reason</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '1.5rem', color: 'var(--text-main)' }}>{summaryData.topReason}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#f1f5f9', borderRadius: '10px', color: '#475569' }}><Info size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>35% of delays</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Reason Distribution */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Delay Reasons</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={reasonDistData}
                                cx="50%" cy="50%"
                                innerRadius={60} outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {reasonDistData.map((entry, index) => (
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
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Avg. Delay Time (Min)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={delayTrendData}>
                            <defs>
                                <linearGradient id="colorDelay" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Area type="monotone" dataKey="avgDelay" stroke="#ef4444" strokeWidth={3} fillUrl="url(#colorDelay)" fill="url(#colorDelay)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Delayed Routes */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Avg. Delay by Route (Min)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart layout="vertical" data={topDelayedRoutes} margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="route" type="category" width={80} axisLine={false} tickLine={false} style={{ fontSize: '0.8rem' }} />
                            <Tooltip contentStyle={{ borderRadius: '10px', border: 'none' }} cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="avgDelay" fill="#f97316" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Delayed Flights Details</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>FLIGHT / AIRLINE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ROUTE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>SCHED / ACTUAL</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>DURATION</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>REASON</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>STATUS</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDelays.map((d) => {
                                const statusStyle = getStatusColor(d.status);
                                return (
                                    <tr key={d.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{d.id}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.airline}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                                {d.route.split('->')[0]} <ArrowRight size={14} /> {d.route.split('->')[1]}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                <span style={{ color: 'var(--text-muted)' }}>Sch:</span> <b>{d.sched}</b>
                                            </div>
                                            <div style={{ fontSize: '0.85rem' }}>
                                                <span style={{ color: 'var(--text-muted)' }}>Act:</span> <b style={{ color: '#ef4444' }}>{d.act}</b>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 700, color: '#ef4444' }}>{d.duration}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                padding: '4px 10px', borderRadius: '6px',
                                                fontSize: '0.8rem', fontWeight: 600,
                                                background: '#f1f5f9', color: 'var(--text-main)'
                                            }}>
                                                {d.reason}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                padding: '4px 10px', borderRadius: '6px',
                                                fontSize: '0.8rem', fontWeight: 700,
                                                background: statusStyle.bg, color: statusStyle.color
                                            }}>
                                                <AlertTriangle size={12} /> {d.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons-central">
                                                <button
                                                    className="btn-icon-premium view"
                                                    data-tooltip="View Root Cause"
                                                    onClick={() => showOperationalFeedback('info', 'Root Cause Analysis', `Analyzing operational data to determine core failure points for ${d.id}...`)}
                                                >
                                                    <Info size={16} />
                                                </button>
                                                <button
                                                    className="btn-icon-premium edit"
                                                    data-tooltip="Update Itinerary"
                                                    onClick={() => showOperationalFeedback('info', 'Operational Re-scheduling', `Opening itinerary mitigation module for impacted flight ${d.id}...`)}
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

export default DelayReportsView;
