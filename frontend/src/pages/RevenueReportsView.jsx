import React, { useState } from 'react';
import {
    DollarSign, TrendingUp, CreditCard, Search, Download, Filter,
    ArrowRight, MoreHorizontal, PieChart as PieIcon, BarChart3, Eye
} from 'lucide-react';
import {
    PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import ConfirmationModal from '../components/ConfirmationModal';

const RevenueReportsView = () => {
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
        totalToday: 485000,
        totalMonth: 12500000,
        avgPerPax: 385,
        topRoute: 'JFK -> LHR'
    };

    const classRevenueData = [
        { name: 'Economy', value: 5500000, color: '#3b82f6' },   // Blue
        { name: 'Business', value: 4500000, color: '#8b5cf6' },  // Purple
        { name: 'First', value: 2500000, color: '#10b981' }      // Green
    ];

    const revenueTrendData = [
        { day: 'Mon', revenue: 450000 },
        { day: 'Tue', revenue: 520000 },
        { day: 'Wed', revenue: 490000 },
        { day: 'Thu', revenue: 620000 },
        { day: 'Fri', revenue: 580000 },
        { day: 'Sat', revenue: 750000 }, // Weekend spike
        { day: 'Sun', revenue: 710000 },
    ];

    const topRevenueRoutes = [
        { route: 'JFK -> LHR', revenue: 85000 },
        { route: 'LHR -> DXB', revenue: 72000 },
        { route: 'DXB -> SIN', revenue: 64000 },
        { route: 'SIN -> SYD', revenue: 58000 },
        { route: 'LAX -> NRT', revenue: 52000 },
    ];

    const revenueTableData = [
        { id: 'FL-203', airline: 'AeroLink', route: 'LHR -> DXB', date: '2024-03-20', sold: 280, revenue: 125000, breakdown: 'Eco: 60k, Bus: 40k, Fir: 25k', status: 'Settled' },
        { id: 'FL-405', airline: 'AeroLink', route: 'DXB -> SIN', date: '2024-03-20', sold: 310, revenue: 98000, breakdown: 'Eco: 50k, Bus: 30k, Fir: 18k', status: 'Settled' },
        { id: 'FL-101', airline: 'GlobalAir', route: 'JFK -> LHR', date: '2024-03-20', sold: 240, revenue: 145000, breakdown: 'Eco: 55k, Bus: 55k, Fir: 35k', status: 'Processing' },
        { id: 'FL-112', airline: 'SkyWays', route: 'CDG -> BER', date: '2024-03-20', sold: 150, revenue: 22000, breakdown: 'Eco: 22k', status: 'Settled' },
        { id: 'FL-334', airline: 'AeroLink', route: 'MIA -> BOG', date: '2024-03-20', sold: 180, revenue: 45000, breakdown: 'Eco: 30k, Bus: 15k', status: 'Settled' },
        { id: 'FL-556', airline: 'JetStream', route: 'JFK -> LAX', date: '2024-03-20', sold: 165, revenue: 38000, breakdown: 'Eco: 25k, Bus: 13k', status: 'Pending' },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('Today');

    const filteredRevenue = revenueTableData.filter(r =>
        r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.route.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Settled': return { bg: '#dcfce7', color: '#166534', icon: <CreditCard size={14} /> };
            case 'Processing': return { bg: '#eff6ff', color: '#1d4ed8', icon: <TrendingUp size={14} /> };
            case 'Pending': return { bg: '#fff7ed', color: '#c2410c', icon: <DollarSign size={14} /> };
            default: return { bg: '#f3f4f6', color: '#374151' };
        }
    };

    return (
        <div className="revenue-reports-view">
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
                            placeholder="Flight, Airline, or Route..."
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
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Revenue Today</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#10b981' }}>{formatCurrency(summaryData.totalToday)}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#ecfdf5', borderRadius: '10px', color: '#059669' }}><DollarSign size={24} /></div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Revenue This Month</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#3b82f6' }}>${(summaryData.totalMonth / 1000000).toFixed(1)}M</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '10px', color: '#3b82f6' }}><TrendingUp size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#3b82f6' }}>+12% vs last month</div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Avg Revenue / Pax</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '2rem', color: '#8b5cf6' }}>${summaryData.avgPerPax}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#f5f3ff', borderRadius: '10px', color: '#7c3aed' }}><PieIcon size={24} /></div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Top Earning Route</p>
                            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '1.5rem', color: 'var(--text-main)' }}>{summaryData.topRoute}</h2>
                        </div>
                        <div style={{ padding: '10px', background: '#fffbeb', borderRadius: '10px', color: '#d97706' }}><BarChart3 size={24} /></div>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>$85k revenue today</div>
                </div>
            </div>

            {/* Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Class Distribution */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Revenue by Class</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={classRevenueData}
                                cx="50%" cy="50%"
                                innerRadius={60} outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {classRevenueData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Revenue Trend */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Daily Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={revenueTrendData}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
                            <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: '10px', border: 'none' }} />
                            <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillUrl="url(#colorRev)" fill="url(#colorRev)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Routes */}
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700 }}>Top Routes by Revenue</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart layout="vertical" data={topRevenueRoutes} margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="route" type="category" width={80} axisLine={false} tickLine={false} style={{ fontSize: '0.8rem' }} />
                            <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: '10px', border: 'none' }} cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Detailed Table */}
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Financial Performance Details</h3>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className="premium-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>FLIGHT / DATE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ROUTE / AIRLINE</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TICKETS SOLD</th>
                                <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL REVENUE</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>BREAKDOWN</th>
                                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>PAYMENT STATUS</th>
                                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRevenue.map((r) => {
                                const statusStyle = getStatusStyle(r.status);
                                return (
                                    <tr key={r.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{r.id}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.date}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                                {r.route}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.airline}</div>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <div style={{ fontWeight: 600 }}>{r.sold}</div>
                                        </td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <div style={{ fontWeight: 700, color: '#166534', fontSize: '1rem' }}>{formatCurrency(r.revenue)}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.breakdown}</div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                padding: '4px 10px', borderRadius: '6px',
                                                fontSize: '0.8rem', fontWeight: 600,
                                                background: statusStyle.bg, color: statusStyle.color
                                            }}>
                                                {statusStyle.icon} {r.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons-central">
                                                <button
                                                    className="btn-icon-premium view"
                                                    data-tooltip="View Transaction Details"
                                                    onClick={() => showOperationalFeedback('info', 'Financial Data Retrieval', `Accessing granular transaction breakdown and tax logs for ${r.id}...`)}
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button
                                                    className="btn-icon-premium edit"
                                                    data-tooltip="Audit Record"
                                                    onClick={() => showOperationalFeedback('info', 'Record Audit Initialized', `Scanning financial verification logs for Record ${r.id} against historical billing...`)}
                                                >
                                                    <BarChart3 size={18} />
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

export default RevenueReportsView;
