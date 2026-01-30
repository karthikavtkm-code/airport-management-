import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users, Plane, Clock, CheckCircle, BarChart, PieChart as PieChartIcon,
    Plus, Edit2, Trash2, Search, Filter, ArrowUpDown,
    Building2, MapPin, Shield, Zap, Info, Activity,
    Box, Briefcase, Settings, DoorOpen, Layout,
    BarChart3, FileText, AlertCircle, Map, Navigation,
    RotateCw, Tag, Database, Smartphone, Globe, ArrowRight,
    Search as SearchIcon, Terminal, Laptop, HardDrive, Cpu, Layers,
    Truck, Heart, ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { useSocket } from '../context/SocketContext';
import { moduleConfigs } from '../configs/moduleConfigs';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import BackButton from '../components/BackButton';
import VisualMap from '../components/VisualMap';
import ReportsPage from './ReportsPage';

import UserManagement from './UserManagement';
import RoleManagement from './RoleManagement';
import PermissionManagement from './PermissionManagement'; // Old version
import ActionControlPanel from './ActionControlPanel'; // New version

import FlightsPage from './FlightsPage';
import FlightSchedulePage from './FlightSchedulePage';
import AircraftPage from './AircraftPage';
import PilotsPage from './PilotsPage';
import CabinCrewPage from './CabinCrewPage';
import FlightStatusDashboard from './FlightStatusDashboard';
import FlightRoutesPage from './FlightRoutesPage';
import LocationsPage from './LocationsPage';
import StopsLayoverPage from './StopsLayoverPage';
import UniversalResourcePage from './UniversalResourcePage';
import AdministrationPage from './AdministrationPage';




import OperationsPage from './OperationsPage';
import GroundOperationsPage from './GroundOperationsPage';
import SecurityDashboard from './SecurityDashboard';
import SurveillanceDashboard from './SurveillanceDashboard';
import PassengerServicesDashboard from './PassengerServicesDashboard';
import PassengerPortal from './PassengerPortal';
import BaggageOpsDashboard from './BaggageOpsDashboard';
import OperationsInfrastructureDashboard from './OperationsInfrastructureDashboard';
import StopLayoutDashboard from './StopLayoutDashboard';
import SchoolBusDashboard from './SchoolBusDashboard';
import SeatAssignmentDashboard from './SeatAssignmentDashboard';
import BaggagePersonnelDashboard from './BaggagePersonnelDashboard';
import RunwayManagementDashboard from './RunwayManagementDashboard';
import TransportServicesPage from './TransportServicesPage';
import AdsManager from './AdsManager';
import AirportDisplayPage from './AirportDisplayPage';
import {
    ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area,
    BarChart as ReBarChart, Bar, PieChart as RePieChart, Pie, Cell, Legend
} from 'recharts';
import { hasPermission } from '../utils/rbac';
import './Dashboard.css';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip-premium">
                <p className="label">{`${label}`}</p>
                <div className="tooltip-items">
                    {payload.map((entry, index) => (
                        <div key={index} className="tooltip-entry" style={{ color: entry.color }}>
                            <span className="dot" style={{ backgroundColor: entry.color }}></span>
                            <span className="name">{entry.name}:</span>
                            <span className="value">{entry.value}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

const NodeEditForm = ({ type, initialData, allowedTypes, onSave, onCancel }) => {
    // Rule 2: Local Form State
    const [localData, setLocalData] = React.useState({
        name: '',
        node_type: '',
        status: 'Active',
        passenger_count: 0,
        ...initialData
    });

    // Rule 3: useEffect for initialization ONLY
    React.useEffect(() => {
        if (initialData) {
            setLocalData({
                name: initialData.name || '',
                node_type: initialData.node_type || (allowedTypes && allowedTypes[0]) || '',
                status: initialData.status || 'Active',
                passenger_count: initialData.passenger_count || 0
            });
        }
    }, [initialData?.id, initialData?.node_type]); // Runs only when ID or Type changes

    const handleChange = (field, value) => {
        setLocalData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(localData); // Rule 5: Update ONLY on submit
    };

    return (
        <form id="nodeForm" onSubmit={handleSubmit}>
            <div className="form-grid">
                <div className="form-group">
                    <label>Name</label>
                    <input
                        type="text"
                        required
                        value={localData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g. Flight BA202"
                        autoFocus
                    />
                </div>
                <div className="form-group">
                    <label>Type</label>
                    <select
                        disabled={type === 'EDIT'}
                        value={localData.node_type}
                        onChange={(e) => handleChange('node_type', e.target.value)}
                    >
                        {allowedTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label>Status</label>
                    <select
                        value={localData.status || 'Active'}
                        onChange={(e) => handleChange('status', e.target.value)}
                    >
                        <option value="Active">Active</option>
                        <option value="Delayed">Delayed</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Boarding">Boarding</option>
                        <option value="Maintenance">Maintenance</option>
                        <option value="Arrived">Arrived</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Passenger Count / Capacity</label>
                    <input
                        type="number"
                        value={localData.passenger_count}
                        onChange={(e) => handleChange('passenger_count', e.target.value)}
                    />
                </div>
            </div>
            <div className="modal-footer-fixed">
                <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
                <button type="submit" className="btn btn-primary">Next</button>
            </div>
        </form>
    );
};

// --- Centralized Mock Data & Helpers ---
const MOCK_DATA = {
    flights: [
        { id: 'FL-101', flightNo: 'BA-249', aircraft: 'Boeing 787', routeId: 'RT-101', pilotId: 'P-001', inchargeId: 'GS-001', status: 'In Flight' },
        { id: 'FL-102', flightNo: 'LH-112', aircraft: 'Airbus A350', routeId: 'RT-102', pilotId: 'P-002', inchargeId: 'GS-002', status: 'Boarding' },
        { id: 'FL-103', flightNo: 'AF-445', aircraft: 'Boeing 777', routeId: 'RT-103', pilotId: 'P-003', inchargeId: 'GS-003', status: 'Delayed' }
    ],
    pilots: [
        { id: 'P-001', name: 'Capt. John Doe', age: 48, license: 'ATPL-9928', flightId: 'FL-101', exp: '20 Yrs', status: 'Active' },
        { id: 'P-002', name: 'Sarah Miller', age: 35, license: 'ATPL-4432', flightId: 'FL-102', exp: '10 Yrs', status: 'Standby' },
        { id: 'P-003', name: 'Mike Ross', age: 42, license: 'ATPL-1102', flightId: 'FL-103', exp: '15 Yrs', status: 'On Leave' }
    ],
    groundStaff: [
        { id: 'GS-001', name: 'Emily Chen', age: 29, empid: 'GS-0021', dept: 'Ground Control', area: 'Gate B1', flightId: 'FL-101', shift: 'Day', exp: '5 Yrs', status: 'On Duty' },
        { id: 'GS-002', name: 'Mark Wilson', age: 33, empid: 'GS-0033', dept: 'Baggage', area: 'Terminal 2', flightId: 'FL-102', shift: 'Evening', exp: '8 Yrs', status: 'On Duty' },
        { id: 'GS-003', name: 'David Kim', age: 45, empid: 'GS-0045', dept: 'Maintenance', area: 'Runway 2', flightId: 'FL-103', shift: 'Night', exp: '12 Yrs', status: 'Off Duty' }
    ],
    passengers: [
        { id: 'PA-001', name: 'Alice Johnson', age: 29, gender: 'F', passport: 'P9928371', booking: 'BK-2910', flightId: 'FL-101', seat: '12A', class: 'Business', bag: '2', status: 'Boarded' },
        { id: 'PA-002', name: 'Robert Smith', age: 44, gender: 'M', passport: 'P1123998', booking: 'BK-3301', flightId: 'FL-101', seat: '22C', class: 'Economy', bag: '1', status: 'Checked In' }
    ],
    routes: [
        { id: 'RT-101', routeid: 'RT-101', origin: 'London (LHR)', dest: 'New York (JFK)', dist: '5585 km', duration: '7h 45m', activeFlightId: 'FL-101', status: 'Active' },
        { id: 'RT-102', routeid: 'RT-102', origin: 'Berlin (BER)', dest: 'Tokyo (HND)', dist: '8910 km', duration: '11h 20m', activeFlightId: 'FL-102', status: 'Active' },
        { id: 'RT-103', routeid: 'RT-103', origin: 'Dubai (DXB)', dest: 'Sydney (SYD)', dist: '12040 km', duration: '14h 0m', activeFlightId: 'FL-103', status: 'Weather Alert' }
    ],
    stops: [
        { id: 'ST-001', stopid: 'ST-001', routeId: 'RT-101', name: 'Refuel Point A', city: 'Reykjavik (KEF)', arr: '10:30 AM', dep: '11:45 AM', dur: '1h 15m', status: 'Scheduled' }
    ],
    users: [
        { id: 1, name: 'Admin User', email: 'admin@aerolink.com', phone: '+1 555-0101', role: 'Super Admin', dept: 'IT', status: 'Active', lastLogin: '2 mins ago', created: 'Jan 10, 2024' }
    ]
};

// Helper Functions
const getFlight = (id) => MOCK_DATA.flights.find(f => f.id === id);
const getFlightByRoute = (routeId) => MOCK_DATA.flights.find(f => f.routeId === routeId);
const getRoute = (id) => MOCK_DATA.routes.find(r => r.id === id);
const getPilot = (id) => MOCK_DATA.pilots.find(p => p.id === id);
const getStaff = (id) => MOCK_DATA.groundStaff.find(s => s.id === id);
const getPassengersForFlight = (flightId) => MOCK_DATA.passengers.filter(p => p.flightId === flightId);
const getStopsForRoute = (routeId) => MOCK_DATA.stops.filter(s => s.routeId === routeId);

const Dashboard = ({ selectedNode, onNodeSelect, refreshSidebar }) => {
    const { user, logout } = useAuth();
    const { success, error, info } = useNotification();
    const { subscribe } = useSocket();
    const navigate = useNavigate();

    // RBAC for the Node Tree management
    const canCreate = hasPermission(user, 'Airport', 'create');
    const canUpdate = hasPermission(user, 'Airport', 'edit');
    const canDelete = hasPermission(user, 'Airport', 'delete');

    const [currentTime, setCurrentTime] = useState(new Date());
    const [liveStatus, setLiveStatus] = useState('System Nominal');
    const [nodes, setNodes] = useState([]);
    const [kpis, setKpis] = useState({ activeFlights: 0, totalPassengers: 0, gateUtilization: 0 });
    const [charts, setCharts] = useState({ flightsPerTerminal: [], passengersPerTerminal: [] });
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        const statusTimer = setInterval(() => {
            const statuses = ['System Nominal', 'Processing Data', 'Syncing Fleet', 'Live Telemetry Active'];
            setLiveStatus(statuses[Math.floor(Math.random() * statuses.length)]);
        }, 3000);
        return () => {
            clearInterval(timer);
            clearInterval(statusTimer);
        };
    }, []);

    const [modalState, setModalState] = useState({ step: 'CLOSED', type: null, data: null });
    const [editingNode, setEditingNode] = useState(null);
    const [newNode, setNewNode] = useState({ name: '', node_type: '', status: 'Active', passenger_count: 0 });
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, type: '', title: '', message: '', confirmLabel: '', onConfirm: () => { } });


    const hierarchyRules = {
        'Airport': ['Administration', 'Operations', 'Ground Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring'],
        'Administration': ['Users', 'Roles', 'Permissions', 'Ads Management'],
        'Operations': ['Flights', 'Flight Routes', 'Airport Display'],
        'Flights': ['Flight Schedule', 'Aircraft', 'Pilots', 'Cabin Crew', 'Flight Status'],
        'Flight Routes': ['Origin', 'Destination', 'Stops (Layover)'],
        'Ground Operations': ['Ground Staff', 'Terminal', 'Runway'],
        'Ground Staff': ['Security Personnel', 'Baggage Handling Personnel', 'Maintenance Personnel'],
        'Terminal': ['Gates', 'Check-in Counters'],
        'Passenger Services': ['Passengers', 'Baggage', 'Lounge', 'Transport Services'],
        'Passenger Service': ['Passengers', 'Baggage', 'Lounge', 'Transport Services'],
        'Passengers': ['Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment'],
        'Baggage': ['Check-in Bag', 'Lost & Found'],
        'Safety & Security': ['Security Staff', 'Surveillance', 'Emergency Response'],
        'Reports & Monitoring': ['Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports']
    };

    const allowedTypes = selectedNode ? (hierarchyRules[selectedNode.node_type] || []) : ['Airport', 'Administration', 'Operations'];
    const COLORS = ['#0ea5e9', '#0284c7', '#38bdf8', '#7dd3fc', '#f97316'];
    const [trendData, setTrendData] = useState([]);
    const [chartTab, setChartTab] = useState('Traffic');

    useEffect(() => {
        // Initial fetch
        fetchKpis();
        fetchCharts();
        fetchTableData(selectedNode?.id);
    }, [selectedNode?.id]);

    // WebSocket Real-time Listeners
    // Rule 4: WebSocket Isolation
    useEffect(() => {
        const handleCreated = () => {
            if (modalState.step === 'CLOSED') {
                if (selectedNode) fetchTableData(selectedNode.id);
                if (refreshSidebar) refreshSidebar();
            }
        };
        const handleUpdated = () => {
            if (modalState.step === 'CLOSED') {
                if (selectedNode) fetchTableData(selectedNode.id);
                if (refreshSidebar) refreshSidebar();
            }
        };
        const handleDeleted = () => {
            if (modalState.step === 'CLOSED') {
                if (selectedNode) fetchTableData(selectedNode.id);
                if (refreshSidebar) refreshSidebar();
            }
        };
        const handleKpi = () => {
            if (modalState.step === 'CLOSED') {
                fetchKpis();
                fetchCharts();
            }
        };

        const cleanup1 = subscribe('node_created', handleCreated);
        const cleanup2 = subscribe('node_updated', handleUpdated);
        const cleanup3 = subscribe('node_deleted', handleDeleted);
        const cleanup4 = subscribe('kpi_updated', handleKpi);

        return () => {
            if (cleanup1) cleanup1();
            if (cleanup2) cleanup2();
            if (cleanup3) cleanup3();
            if (cleanup4) cleanup4();
        };
    }, [selectedNode, subscribe, modalState.step]); // Re-bind on step change

    const fetchKpis = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/nodes/kpis', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setKpis(res.data);
        } catch (error) {
            console.error("Failed to fetch KPIs:", error);
        }
    };

    const fetchCharts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/nodes/charts', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCharts(res.data);

            const mockTrend = Array.from({ length: 12 }, (_, i) => ({
                time: `${i * 2}:00`,
                pax: Math.floor(Math.random() * 500) + 100,
                flights: Math.floor(Math.random() * 20) + 5
            }));
            setTrendData(mockTrend);
        } catch (error) {
            console.error("Failed to fetch charts:", error);
        }
    };

    const fetchTableData = async (parentId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/nodes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (Array.isArray(res.data)) {
                if (parentId) {
                    setNodes(res.data.filter(n => n.parent_id === parentId));
                } else {
                    setNodes(res.data.filter(n => n.node_type === 'Airport'));
                }
            } else {
                setNodes([]);
            }
        } catch (error) {
            console.error("Failed to fetch table data:", error);
            setNodes([]);
        }
    };

    const openFormModal = (nodeToEdit = null) => {
        setModalState({
            step: 'FORM',
            type: nodeToEdit ? 'EDIT' : 'ADD',
            data: nodeToEdit
        });
    };

    const handleFormSubmit = (localData) => {
        // Step transition only, no network call here
        setModalState(prev => ({ ...prev, step: 'CONFIRM', data: localData }));
    };

    const handleDeleteClick = (node) => {
        setConfirmModal({
            isOpen: true,
            type: 'danger',
            title: 'Delete Item',
            message: `Are you sure you want to delete "${node.name}"? This action cannot be undone.`,
            confirmLabel: 'Delete',
            onConfirm: async () => {
                try {
                    const token = localStorage.getItem('token');
                    await axios.delete(`http://localhost:5000/api/nodes/${node.id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    success(`${node.name} deleted successfully.`);
                    fetchTableData(selectedNode?.id);
                    fetchKpis();
                    fetchCharts();
                    if (refreshSidebar) refreshSidebar();
                    closeConfirmModal();
                } catch (err) {
                    error(err.response?.data?.message || 'Delete failed');
                }
            }
        });
    };

    const confirmAction = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const nodeData = modalState.data;

            if (modalState.type === 'DELETE') {
                await axios.delete(`http://localhost:5000/api/nodes/${nodeData.id}`, { headers });
                success(`${nodeData.name} deleted successfully.`);
            } else {
                const payload = { ...nodeData, passenger_count: parseInt(nodeData.passenger_count || 0) };
                if (modalState.type === 'EDIT') {
                    await axios.put(`http://localhost:5000/api/nodes/${nodeData.id}`, payload, { headers });
                    success(`${nodeData.name} updated successfully.`);
                } else {
                    await axios.post('http://localhost:5000/api/nodes', {
                        ...payload,
                        parent_id: selectedNode?.id
                    }, { headers });
                    success(`${nodeData.name} created successfully.`);
                }
            }
            // Rule 7: Submission Flow
            closeModal();
            fetchTableData(selectedNode?.id);
            fetchKpis();
            fetchCharts();
            if (refreshSidebar) refreshSidebar();
        } catch (err) {
            error(err.response?.data?.message || 'Operation failed');
        }
    };

    const closeModal = () => {
        setModalState({ step: 'CLOSED', type: null, data: null });
    };

    const closeConfirmModal = () => {
        setConfirmModal({ isOpen: false, type: '', title: '', message: '', confirmLabel: '', onConfirm: () => { } });
    };

    const getBreadcrumbs = () => {
        if (!selectedNode) return ['Dashboard', 'International Hub'];
        return ['Airport', selectedNode.name];
    };

    const getModalTitle = () => {
        if (modalState.step === 'CONFIRM') return 'Confirmation';
        return editingNode ? 'Edit Details' : 'Add New Item';
    };

    const renderModalContent = () => {
        if (modalState.step === 'FORM') {
            return (
                <NodeEditForm
                    type={modalState.type}
                    initialData={modalState.data}
                    allowedTypes={allowedTypes}
                    onSave={handleFormSubmit}
                    onCancel={closeModal}
                />
            );
        } else if (modalState.step === 'CONFIRM') {
            const isDelete = modalState.type === 'DELETE';
            return (
                <div className="confirmation-content" style={{ textAlign: 'center', padding: '1rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                        {isDelete ? '🗑️' : '💾'}
                    </div>
                    <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                        {isDelete ? 'Delete Item?' : 'Save Changes?'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)' }}>
                        {isDelete
                            ? `Are you sure you want to delete "${modalState.data?.name}"? This action cannot be undone.`
                            : `Are you sure you want to save these changes to "${modalState.data?.name}"?`
                        }
                    </p>
                </div>
            );
        }
        return null;
    };

    const renderModalFooter = () => {
        if (modalState.step === 'FORM') {
            return null; // Moved into NodeEditForm
        } else {
            return (
                <>
                    <button type="button" className="btn btn-outline" onClick={() => modalState.type === 'DELETE' ? closeModal() : setModalState(prev => ({ ...prev, step: 'FORM' }))}>
                        {modalState.type === 'DELETE' ? 'Cancel' : 'Back'}
                    </button>
                    <button
                        type="button"
                        className={`btn ${modalState.type === 'DELETE' ? 'btn-danger' : 'btn-primary'}`}
                        onClick={confirmAction}
                        style={modalState.type === 'DELETE' ? { background: '#ef4444', color: 'white', borderColor: '#ef4444' } : {}}
                    >
                        {modalState.type === 'DELETE' ? 'Yes, Delete' : 'Yes, Save'}
                    </button>
                </>
            );
        }
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip" style={{
                    background: 'white',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    border: '1px solid #f1f5f9'
                }}>
                    <p className="label" style={{ fontWeight: 700, margin: 0, color: '#0f172a' }}>{label || payload[0].name}</p>
                    <p className="intro" style={{ margin: '4px 0 0', color: '#6366f1', fontWeight: 600 }}>
                        {payload[0].value.toLocaleString()} {payload[0].dataKey === 'flights' ? 'Flights' : 'Pax'}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className={`dashboard fade-in ${selectedNode?.node_type === 'Digital Signage' ? 'dashboard-full-screen' : ''}`}>
            {selectedNode && (
                <div style={{ marginBottom: '1rem' }}>
                    <BackButton
                        onClick={() => onNodeSelect(null)}
                        label="Back to Dashboard"
                    />
                </div>
            )}
            {selectedNode?.node_type !== 'Digital Signage' && (
                <header className="dashboard-header">
                    <div className="header-meta">
                        <h1 style={{ letterSpacing: '-0.02em' }}>{selectedNode ? selectedNode.name : 'Airport Management'}</h1>
                        <div className="header-sub-row">
                            <p className="subtitle">
                                {selectedNode
                                    ? `Managing ${selectedNode.node_type} operations & sector resources`
                                    : 'Advanced Air Operations Control Center'
                                }
                            </p>
                            <div className="live-indicators">
                                <div className="indicator-group" style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '4px 10px', borderRadius: '8px' }}>
                                    <Clock size={14} color="#6366f1" />
                                    <span className="live-clock" style={{ color: '#6366f1', fontWeight: 700 }}>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="indicator-group">
                                    <div className="status-dot-green"></div>
                                    <span className="live-status-text" style={{ textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.05em' }}>{liveStatus}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    {!selectedNode && (
                        <div className="header-actions">
                            <div className="search-wrapper">
                                <SearchIcon size={18} color="var(--text-muted)" />
                                <input
                                    type="text"
                                    placeholder="Search fleet..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <button className="search-btn-inner">
                                    Search
                                </button>
                            </div>
                            {allowedTypes.length > 0 && canCreate && (
                                <button className="btn btn-primary" onClick={() => openFormModal(null)}>
                                    <Plus size={18} />
                                    <span>Add New</span>
                                </button>
                            )}
                        </div>
                    )}
                </header>
            )}

            {(!selectedNode || selectedNode.node_type === 'Airport' || selectedNode.node_type === 'Dashboard') && (
                <div className="dashboard-content-dense">
                    <div className="kpi-grid-dense">
                        <KPICard title="Live Flights" value={kpis.activeFlights} icon={<Plane />} trend="+12%" />
                        <KPICard title="Pax Flow" value={(kpis.totalPassengers / 1000).toFixed(1) + 'k'} icon={<Users />} trend="+5%" />
                        <KPICard title="Gate Load" value={`${kpis.gateUtilization}%`} icon={<DoorOpen />} status={kpis.gateUtilization > 80 ? 'warning' : 'normal'} />
                        <KPICard title="Avg Delay" value="12m" icon={<Clock />} status="good" />
                        <KPICard title="Security" value="Low" icon={<Shield />} status="good" />
                    </div>

                    <div className="main-grid-layout">
                        <div className="charts-column">
                            <div className="chart-card-dense">
                                <div className="chart-header-dense">
                                    <div className="chart-title-wrap">
                                        <h3>Logistics Overview</h3>
                                        <div className="live-data-badge">
                                            <span className="dot"></span>
                                            LIVE DATA
                                        </div>
                                    </div>
                                    <div className="chart-tabs">
                                        <button className={`chart-tab ${chartTab === 'Traffic' ? 'active' : ''}`} onClick={() => setChartTab('Traffic')}>Traffic</button>
                                        <button className={`chart-tab ${chartTab === 'Fuel' ? 'active' : ''}`} onClick={() => setChartTab('Fuel')}>Fuel</button>
                                    </div>
                                </div>
                                <div className="chart-container-dense">
                                    <ResponsiveContainer width="100%" height={240}>
                                        <AreaChart data={trendData}>
                                            <defs>
                                                <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                                            <Tooltip content={<CustomTooltip />} />
                                            {chartTab === 'Traffic' && (
                                                <Area type="monotone" dataKey="pax" name="Passenger Flow" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorFlow)" />
                                            )}
                                            {chartTab === 'Fuel' && (
                                                <Area type="monotone" dataKey="flights" name="Fleet Traffic" stroke="var(--accent)" strokeWidth={3} fillOpacity={1} fill="rgba(249, 115, 22, 0.1)" />
                                            )}
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        <div className="info-column">
                            <div className="panel-card-dense">
                                <div className="panel-header">
                                    <Activity size={16} />
                                    <h3>System Health</h3>
                                </div>
                                <div className="list-dense">
                                    <div className="list-item">
                                        <span className="label">Baggage System</span>
                                        <span className="status-badge-mini success">98% UP</span>
                                    </div>
                                    <div className="list-item">
                                        <span className="label">Check-in Kiosks</span>
                                        <span className="status-badge-mini warning">Maintenance</span>
                                    </div>
                                    <div className="list-item">
                                        <span className="label">Runway Lighting</span>
                                        <span className="status-badge-mini success">100% UP</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedNode && selectedNode.node_type === 'Users' && (
                <UserManagement />
            )}

            {selectedNode && selectedNode.node_type === 'Roles' && (
                <RoleManagement />
            )}

            {selectedNode && selectedNode.node_type === 'Permissions' && (
                <ActionControlPanel />
            )}

            {selectedNode && selectedNode.node_type === 'Administration' && (
                <AdministrationPage onNavigate={(childType) => {
                    const childNode = nodes.find(n => n.node_type === childType && n.parent_id === selectedNode.id);
                    if (childNode && onNodeSelect) onNodeSelect(childNode);
                }} />
            )}

            {selectedNode && selectedNode.node_type === 'Operations' && (
                <OperationsPage onNavigate={(childType) => {
                    const childNode = nodes.find(n => n.node_type === childType && n.parent_id === selectedNode.id);
                    if (childNode && onNodeSelect) onNodeSelect(childNode);
                }} />
            )}

            {selectedNode && selectedNode.node_type === 'Ground Operations' && (
                <GroundOperationsPage onNavigate={(childType) => {
                    const childNode = nodes.find(n => n.node_type === childType && n.parent_id === selectedNode.id);
                    if (childNode && onNodeSelect) onNodeSelect(childNode);
                }} />
            )}

            {selectedNode && selectedNode.node_type === 'Flights' && (
                <FlightsPage />
            )}

            {selectedNode && selectedNode.node_type === 'Flight Schedule' && (
                <FlightSchedulePage />
            )}

            {selectedNode && selectedNode.node_type === 'Aircraft' && (
                <AircraftPage />
            )}

            {selectedNode && selectedNode.node_type === 'Pilots' && (
                <PilotsPage />
            )}

            {selectedNode && selectedNode.node_type === 'Cabin Crew' && (
                <CabinCrewPage />
            )}

            {selectedNode && selectedNode.node_type === 'Flight Status' && (
                <FlightStatusDashboard />
            )}

            {selectedNode && selectedNode.node_type === 'Flight Routes' && (
                <FlightRoutesPage />
            )}

            {selectedNode && selectedNode.node_type === 'Airport' && (
                <div className="hub-dashboard">
                    <VisualMap onNavigate={(visualNode) => {
                        // Map visual nodes to system node_types for navigation
                        const typeMap = {
                            'admin_users': 'Users',
                            'admin_roles': 'Roles',
                            'admin_perms': 'Permissions',
                            'ops_flight': 'Flights',
                            'ops_schedule': 'Flight Schedule',
                            'ops_aircraft': 'Aircraft',
                            'ops_pilots': 'Pilots',
                            'ops_crew': 'Cabin Crew',
                            'ops_status': 'Flight Status',
                            'ops_route': 'Flight Routes',
                            'ops_origin': 'Origin',
                            'ops_dest': 'Destination',
                            'ops_stops': 'Stops (Layover)',
                            'ops_loc': 'Origin',
                            'grd_terminal': 'Terminal',
                            'grd_runway': 'Runway',
                            'grd_gates': 'Gates',
                            'grd_counters': 'Check-in Counters',
                            'grd_staff': 'Ground Staff',
                            'pax_passenger': 'Passengers',
                            'pax_baggage': 'Baggage',
                            'pax_lost': 'Lost & Found',
                            'pax_lounge': 'Lounge',
                            'pax_portal': 'Passenger Portal',
                            'rep_reports': 'Reports & Monitoring',
                            'sec_surveillance': 'Surveillance',
                            'sec_emergency': 'Emergency Response'
                        };

                        const targetType = typeMap[visualNode.id] || visualNode.label;

                        // Create synthetic node to trigger view switch
                        onNodeSelect({
                            id: `visual_${visualNode.id}`,
                            node_type: targetType,
                            name: visualNode.label,
                            parent_id: selectedNode.id
                        });
                    }} />
                </div>
            )}

            {(selectedNode && (selectedNode.node_type === 'Origin' || selectedNode.node_type === 'Destination')) && (
                <LocationsPage type={selectedNode.node_type} />
            )}

            {selectedNode && selectedNode.node_type === 'Stops (Layover)' && (
                <StopsLayoverPage />
            )}


            {selectedNode && (
                ['Reports & Monitoring', 'Analytics', 'Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports'].includes(selectedNode.node_type)
            ) && (
                    <ReportsPage initialTab={
                        selectedNode.node_type === 'Flight Reports' ? 'flight-analytics' :
                            selectedNode.node_type === 'Passenger Reports' ? 'passenger-analytics' :
                                selectedNode.node_type === 'Delay Reports' ? 'delay-analytics' :
                                    selectedNode.node_type === 'Revenue Reports' ? 'revenue-analytics' :
                                        'dashboard'
                    } />
                )}

            {selectedNode && (
                ['Safety & Security', 'Surveillance', 'Security Staff', 'Emergency Response'].includes(selectedNode.node_type)
            ) && (
                    selectedNode.node_type === 'Surveillance' ? (
                        <SurveillanceDashboard />
                    ) : (
                        <SecurityDashboard initialTab={
                            selectedNode.node_type === 'Security Staff' ? 'staff' :
                                selectedNode.node_type === 'Emergency Response' ? 'emergency' :
                                    'surveillance'
                        } />
                    )
                )}

            {selectedNode && (
                ['Passenger Services', 'Passengers', 'Lounge', 'Lounge Access', 'Lounge Services', 'Additional Services', 'Special Services'].includes(selectedNode.node_type)
            ) && (
                    <PassengerServicesDashboard initialTab={
                        selectedNode.node_type === 'Passengers' ? 'passengers' :
                            ['Lounge', 'Lounge Access', 'Lounge Services'].includes(selectedNode.node_type) ? 'lounge' :
                                ['Additional Services', 'Special Services'].includes(selectedNode.node_type) ? 'services' :
                                    'passengers'
                    } />
                )}

            {selectedNode && (
                ['Baggage', 'Check-in Bag', 'Lost & Found'].includes(selectedNode.node_type)
            ) && (
                    <BaggageOpsDashboard initialMode={
                        selectedNode.node_type === 'Lost & Found' ? 'lost-found' : 'check-in'
                    } />
                )}

            {selectedNode && selectedNode.node_type === 'Transport Services' && (
                <TransportServicesPage />
            )}

            {selectedNode && selectedNode.node_type === 'Airport Display' && (
                <div className="full-screen-signage-wrapper">
                    <AirportDisplayPage />
                </div>
            )}

            {selectedNode && selectedNode.node_type === 'Transport' && (
                <TransportServicesPage />
            )}

            {selectedNode && (
                ['Shuttle Bus', 'Transport Hub', 'Taxi', 'Stops'].includes(selectedNode.node_type)
            ) && (
                    <SchoolBusDashboard />
                )}

            {selectedNode && (
                ['Passenger Portal', 'Booking', 'Tickets', 'Boarding Pass'].includes(selectedNode.node_type)
            ) && (
                    <PassengerPortal
                        initialTab={
                            selectedNode.node_type === 'Booking' ? 'booking' :
                                selectedNode.node_type === 'Tickets' ? 'tickets' :
                                    selectedNode.node_type === 'Boarding Pass' ? 'boarding-pass' :
                                        'dashboard'
                        }
                        initialBookingStep="search"
                    />
                )}

            {selectedNode && selectedNode.node_type === 'Seat Assignment' && (
                <SeatAssignmentDashboard />
            )}

            {selectedNode && selectedNode.node_type === 'Ads Management' && (
                <AdsManager />
            )}

            {selectedNode && (
                ['Infrastructure', 'Ground Staff', 'Security Personnel', 'Baggage Handling', 'Baggage Handling Personnel', 'Maintenance Personnel', 'Terminal', 'Terminals', 'Gates', 'Check-in Counters', 'Runway', 'Runways'].includes(selectedNode.node_type)
            ) && !moduleConfigs[selectedNode.node_type] && (
                    <OperationsInfrastructureDashboard initialSection={
                        ['Ground Staff'].includes(selectedNode.node_type) ? 'staff' :
                            selectedNode.node_type === 'Security Personnel' ? 'security' :
                                ['Baggage Handling', 'Baggage Handling Personnel'].includes(selectedNode.node_type) ? 'baggage' :
                                    selectedNode.node_type === 'Maintenance Personnel' ? 'maintenance' :
                                        ['Terminal', 'Terminals', 'Infrastructure'].includes(selectedNode.node_type) ? (['Terminal', 'Terminals'].includes(selectedNode.node_type) || selectedNode.node_type === 'Infrastructure' ? 'terminal' : 'terminal') :
                                            selectedNode.node_type === 'Gates' ? 'gates' :
                                                selectedNode.node_type === 'Check-in Counters' ? 'counters' :
                                                    ['Runway', 'Runways'].includes(selectedNode.node_type) ? 'runway' :
                                                        'staff'
                    } />
                )}


            {selectedNode && moduleConfigs[selectedNode.node_type] && (
                <UniversalResourcePage type={selectedNode.node_type} />
            )}

            {selectedNode && !['Users', 'Roles', 'Permissions', 'Flights', 'Administration', 'Operations', 'Ground Operations', 'Infrastructure',
                'Flight Schedule', 'Aircraft', 'Pilots', 'Cabin Crew', 'Flight Status', 'Flight Routes', 'Origin', 'Destination', 'Stops',
                'Airport', 'Reports & Monitoring', 'Analytics', 'Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports',
                'Safety & Security', 'Surveillance', 'Security Staff', 'Emergency Response',
                'Passenger Services', 'Passengers', 'Lounge', 'Lounge Access', 'Lounge Services', 'Additional Services', 'Special Services',
                'Transport Services', 'Shuttle Bus', 'Taxi', 'Transport Hub',
                'Baggage', 'Passenger Portal', 'Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment', 'Dashboard'
            ].includes(selectedNode.node_type) && !moduleConfigs[selectedNode.node_type] && (
                    <>
                        <div className="dashboard-content-header" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem', gap: '1rem' }}>
                            <div className="table-controls">
                                <button className="btn btn-outline" onClick={() => fetchTableData(selectedNode.id)}><RotateCw size={14} /> Refresh</button>
                                {allowedTypes.length > 0 && (
                                    <button className="btn btn-add" onClick={() => openFormModal(null)}><Plus size={14} /> <span>Add New</span></button>
                                )}
                            </div>
                        </div>

                        {nodes.length > 0 && (
                            <div className="section-card">
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Type</th>
                                                <th>Status</th>
                                                <th>Passenger Load</th>
                                                <th style={{ textAlign: 'center' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {nodes.map(row => (
                                                <tr key={row.id} className="interactive-row">
                                                    <td><strong>{row.name}</strong></td>
                                                    <td><span className="type-badge">{row.node_type}</span></td>
                                                    <td><span className={`status-pill ${row.status?.toLowerCase() || 'active'}`}>{row.status || 'Active'}</span></td>
                                                    <td>
                                                        <div className="pax-count-cell">
                                                            <Users size={14} style={{ marginRight: '6px', opacity: 0.7 }} />
                                                            <span>{row.passenger_count || 0}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons-central">
                                                            <button className="btn-icon-premium edit" onClick={() => openFormModal(row)}><Edit2 size={12} /></button>
                                                            <button className="btn-icon-premium delete" onClick={() => handleDeleteClick(row)}><Trash2 size={12} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}


            <Modal
                isOpen={modalState.step !== 'CLOSED'}
                onClose={closeModal}
                title={getModalTitle()}
                footer={renderModalFooter()}
            >
                {renderModalContent()}
            </Modal>

            <ConfirmationModal
                {...confirmModal}
                onClose={closeConfirmModal}
            />
        </div>
    );
};

const KPICard = ({ title, value, icon, trend, status }) => {
    return (
        <div className={`kpi-minimal ${status || ''}`}>
            <div className="kpi-header">
                <span className="kpi-label">{title}</span>
                <div className="kpi-icon-wrap">
                    {React.cloneElement(icon, { size: 18 })}
                </div>
            </div>
            <div className="kpi-body">
                <span className="kpi-main-val">{value}</span>
                {trend && <span className={`kpi-trend ${trend.startsWith('+') ? 'up' : 'down'}`}>{trend}</span>}
            </div>
        </div>
    );
};

export default Dashboard;
