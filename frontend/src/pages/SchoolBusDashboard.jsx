import React, { useState } from 'react';
import {
    MapPin, Bus, Users, Clock, AlertTriangle,
    Plus, Edit3, UserCheck, Power, Search,
    Filter, Map as MapIcon, Calendar, ArrowRight,
    Users as StudentsIcon, CheckCircle2, XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './SchoolBusDashboard.css';

const SchoolBusDashboard = () => {
    const [selectedStop, setSelectedStop] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Mock Data for School Bus System
    const stopsData = [
        {
            id: 'STP-101',
            name: 'Oakwood Garden Entrance',
            route: 'Route Alpha (Blue)',
            pickupTime: '07:15 AM',
            dropTime: '03:45 PM',
            studentCount: 12,
            status: 'Active',
            coordinates: { x: 20, y: 30 },
            students: [
                { id: 'S1', name: 'James Wilson', class: 'Grade 5-A' },
                { id: 'S2', name: 'Emma Thompson', class: 'Grade 3-B' },
                { id: 'S3', name: 'Lucas Garcia', class: 'Grade 4-C' }
            ],
            attendance: { present: 10, absent: 2 }
        },
        {
            id: 'STP-102',
            name: 'Cedar Street Library',
            route: 'Route Alpha (Blue)',
            pickupTime: '07:30 AM',
            dropTime: '04:00 PM',
            studentCount: 8,
            status: 'Active',
            coordinates: { x: 45, y: 40 },
            students: [
                { id: 'S4', name: 'Sophia Chen', class: 'Grade 2-A' },
                { id: 'S5', name: 'Oliver Brown', class: 'Grade 5-B' }
            ],
            attendance: { present: 8, absent: 0 }
        },
        {
            id: 'STP-103',
            name: 'Pine Ridge Apartments',
            route: 'Route Beta (Green)',
            pickupTime: '07:10 AM',
            dropTime: '03:50 PM',
            studentCount: 15,
            status: 'Active',
            coordinates: { x: 70, y: 65 },
            students: [
                { id: 'S6', name: 'Mia Davis', class: 'Grade 1-C' },
                { id: 'S7', name: 'Noah Miller', class: 'Grade 4-A' }
            ],
            attendance: { present: 14, absent: 1 }
        },
        {
            id: 'STP-104',
            name: 'Westside Community Center',
            route: 'Route Gamma (Yellow)',
            pickupTime: '07:45 AM',
            dropTime: '04:15 PM',
            studentCount: 5,
            status: 'Inactive',
            coordinates: { x: 35, y: 80 },
            students: [],
            attendance: { present: 0, absent: 0 }
        }
    ];

    const currentStop = selectedStop || stopsData[0];

    return (
        <div className="school-bus-dashboard fade-in">
            {/* Header section with Title and Global Actions */}
            <div className="dashboard-header">
                <div className="header-title-group">
                    <h1>Stop Layout Dashboard – School Bus Management System</h1>
                    <p>Strategic management of student pickup and drop locations</p>
                </div>
                <div className="header-actions">
                    <button className="btn-outline">
                        <MapIcon size={18} /> View Network
                    </button>
                    <button className="btn-primary">
                        <Plus size={18} /> Add New Stop
                    </button>
                </div>
            </div>

            {/* Top Summary Cards */}
            <div className="summary-grid">
                <div className="summary-card">
                    <div className="card-icon blue">
                        <MapPin size={24} />
                    </div>
                    <div className="card-info">
                        <div className="label">Total Stops</div>
                        <div className="value">24</div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="card-icon green">
                        <Bus size={24} />
                    </div>
                    <div className="card-info">
                        <div className="label">Active Routes</div>
                        <div className="value">08</div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="card-icon blue">
                        <StudentsIcon size={24} />
                    </div>
                    <div className="card-info">
                        <div className="label">Students Assigned</div>
                        <div className="value">342</div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="card-icon yellow">
                        <Clock size={24} />
                    </div>
                    <div className="card-info">
                        <div className="label">Next Pickup</div>
                        <div className="value">07:15 AM</div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="card-icon red">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="card-info">
                        <div className="label">Alerts / Issues</div>
                        <div className="value">02</div>
                    </div>
                </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="dashboard-main-grid">
                {/* Left Section: Map View */}
                <div className="map-container">
                    <div className="map-header">
                        <div className="map-title">
                            <MapIcon size={20} />
                            <span>Stop Location Map</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="icon-btn" title="Recenter"><Search size={16} /></button>
                            <button className="icon-btn" title="Filter Routes"><Filter size={16} /></button>
                        </div>
                    </div>
                    <div className="map-visual">
                        {/* Simulation of a map with pins and routes */}
                        <div className="route-path" style={{ width: '40%', height: '40%', top: '25%', left: '20%', transform: 'rotate(-15deg)' }}></div>
                        <div className="route-path" style={{ width: '30%', height: '50%', top: '40%', left: '45%', borderStyle: 'dotted', borderColor: 'var(--school-green)' }}></div>

                        {stopsData.map(stop => (
                            <motion.div
                                key={stop.id}
                                className="map-pin"
                                style={{ top: `${stop.coordinates.y}%`, left: `${stop.coordinates.x}%` }}
                                whileHover={{ scale: 1.2 }}
                                onClick={() => setSelectedStop(stop)}
                            >
                                <div style={{
                                    background: stop.id === currentStop.id ? 'var(--school-blue)' : 'white',
                                    color: stop.id === currentStop.id ? 'white' : 'var(--school-blue)',
                                    padding: '6px',
                                    borderRadius: '50%',
                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                    border: '2px solid var(--school-blue)'
                                }}>
                                    <MapPin size={20} />
                                </div>
                                <div style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    background: 'rgba(255,255,255,0.9)',
                                    padding: '2px 8px',
                                    borderRadius: '4px',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                    marginTop: '4px',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                }}>
                                    {stop.name}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Right Section: Panels */}
                <div className="side-panels">
                    {/* Student Assignment Panel */}
                    <div className="panel student-assignment">
                        <div className="panel-header">
                            <StudentsIcon size={20} color="var(--school-blue)" />
                            <h3>Student Assignment Panel</h3>
                        </div>
                        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{currentStop.name}</span>
                            <span style={{ background: 'var(--school-blue-light)', color: 'var(--school-blue)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                                {currentStop.studentCount} Students
                            </span>
                        </div>
                        <div className="student-list">
                            {currentStop.students.length > 0 ? (
                                currentStop.students.map(student => (
                                    <div key={student.id} className="student-item">
                                        <div className="student-info">
                                            <div className="student-avatar">{student.name.charAt(0)}</div>
                                            <div>
                                                <div className="student-name">{student.name}</div>
                                                <div className="student-class">{student.class}</div>
                                            </div>
                                        </div>
                                        <button className="icon-btn"><ArrowRight size={14} /></button>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    No students assigned to this stop.
                                </div>
                            )}
                        </div>
                        <button className="btn-outline" style={{ width: '100%', marginTop: '1rem', fontSize: '0.8125rem' }}>
                            <Plus size={14} /> Assign Students
                        </button>
                    </div>

                    {/* Attendance Snapshot */}
                    <div className="panel attendance-snapshot">
                        <div className="panel-header">
                            <Calendar size={20} color="var(--school-green)" />
                            <h3>Attendance Snapshot</h3>
                        </div>
                        <div className="attendance-stats">
                            <div className="stat-item present">
                                <div className="count">{currentStop.attendance.present}</div>
                                <div className="label">Present</div>
                            </div>
                            <div className="stat-item absent">
                                <div className="count">{currentStop.attendance.absent}</div>
                                <div className="label">Absent</div>
                            </div>
                        </div>
                        <div style={{ marginTop: '1.5rem', background: 'var(--bg-main)', padding: '0.875rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckCircle2 size={16} color="var(--school-green)" />
                            <span style={{ fontSize: '0.75rem', color: TEXT_MUTED }}>Average compliance: 94% this week</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Section: Stop Details Table */}
            <div className="data-section stop-details">
                <div className="section-header">
                    <h2>Stop Details Table</h2>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                placeholder="Search stops..."
                                style={{ padding: '0.5rem 1rem 0.5rem 2.2rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.875rem' }}
                            />
                        </div>
                        <button className="btn-outline" style={{ padding: '0.5rem 1rem' }}><Filter size={16} /> Filter</button>
                    </div>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Stop Name</th>
                                <th>Route Name</th>
                                <th>Pickup Time</th>
                                <th>Drop Time</th>
                                <th>Students</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stopsData.map(stop => (
                                <tr key={stop.id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{stop.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stop.id}</div>
                                    </td>
                                    <td>{stop.route}</td>
                                    <td><Clock size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> {stop.pickupTime}</td>
                                    <td><Clock size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> {stop.dropTime}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <StudentsIcon size={14} />
                                            <span>{stop.studentCount}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${stop.status.toLowerCase()}`}>
                                            {stop.status}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                                            <button className="icon-btn" title="Edit"><Edit3 size={16} /></button>
                                            <button className="icon-btn" title="Assign Students"><UserCheck size={16} /></button>
                                            <button className="icon-btn" title={stop.status === 'Active' ? 'Disable' : 'Enable'}>
                                                <Power size={16} color={stop.status === 'Active' ? 'var(--school-red)' : 'var(--school-green)'} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div >
    );
};

const TEXT_MUTED = "#64748b"; // Local helper for inline styles

export default SchoolBusDashboard;
