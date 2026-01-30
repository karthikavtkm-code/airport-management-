import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { SocketProvider } from './context/SocketContext';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import CabinCrewLogin from './pages/CabinCrewLogin';
import SsoCallback from './pages/SsoCallback';
import PassengerPortal from './pages/PassengerPortal'; // Import added
import TransportServicesPage from './pages/TransportServicesPage'; // Import added
import PassengerServicesDashboard from './pages/PassengerServicesDashboard'; // Import added
import AdsManager from './pages/AdsManager'; // Import added
import AirportDisplayPage from './pages/AirportDisplayPage'; // Import added
import AirportAdVideoSignage from './pages/AirportAdVideoSignage'; // Import added
import AirportDigitalSignage from './pages/AirportDigitalSignage'; // Import added
import FlightDisplayBoard from './components/FlightDisplayBoard'; // Import added
import { Menu, X } from 'lucide-react';
import './App.css';

const TerminalFlightBoardWrapper = () => {
    const { terminalId } = useParams();
    return <FlightDisplayBoard type="departures" terminal={terminalId} limit={15} />;
};

const AppContent = () => {
    const { user, loading } = useAuth();
    const [selectedNode, setSelectedNode] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024);
    const [sidebarKey, setSidebarKey] = useState(0);
    const location = useLocation();
    const token = localStorage.getItem('token');

    // Sync sidebar state with window size
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 1024) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial check

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Close on ESC
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape' && sidebarOpen) {
                setSidebarOpen(false);
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [sidebarOpen]);

    if (location.pathname === '/auth/callback') {
        return <SsoCallback />;
    }

    if (!user && !loading && !token) {
        return <Login />;
    }

    const showDashboard = user || (loading && token);

    if (!showDashboard) {
        return <Login />;
    }

    const refreshSidebar = () => setSidebarKey(prev => prev + 1);

    return (
        <div className={`dashboard-layout ${sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
            <button
                className={`sidebar-toggle-btn ${sidebarOpen ? 'open' : ''}`}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? "Close Sidebar" : "Open Sidebar"}
                aria-expanded={sidebarOpen}
            >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Overlay and Blur removed per requirement: "No blur, no overlay affecting the dashboard" */}

            <div className={`sidebar-wrapper ${sidebarOpen ? 'open' : ''}`}>
                <Sidebar
                    key={sidebarKey}
                    onNodeSelect={(node) => {
                        setSelectedNode(node);
                        if (window.innerWidth <= 1024) setSidebarOpen(false);
                    }}
                    onClose={() => setSidebarOpen(false)}
                    selectedNodeId={selectedNode?.id}
                />
            </div>

            <main className="main-content">
                {loading ? (
                    <div className="loading-screen-content">
                        <div className="loader-orbit">
                            <div className="inner-orbit"></div>
                        </div>
                        <p>Synchronizing Hub Data...</p>
                    </div>
                ) : (
                    <Dashboard
                        selectedNode={selectedNode}
                        onNodeSelect={(node) => {
                            setSelectedNode(node);
                            if (window.innerWidth <= 1024) setSidebarOpen(false);
                        }}
                        refreshSidebar={refreshSidebar}
                    />
                )}
            </main>
            <Chatbot />
        </div>
    );
};

const App = () => (
    <BrowserRouter>
        <NotificationProvider>
            <SocketProvider>
                <AuthProvider>
                    <Routes>
                        <Route path="/passenger-portal" element={
                            <div className="dashboard-layout sidebar-collapsed">
                                <Sidebar collapsed={true} />
                                <main className="main-content">
                                    <PassengerPortal initialTab="tickets" />
                                </main>
                                <Chatbot />
                            </div>
                        } />
                        <Route path="/transport-status" element={
                            <div className="dashboard-layout sidebar-collapsed">
                                <Sidebar collapsed={true} />
                                <main className="main-content">
                                    <TransportServicesPage />
                                </main>
                                <Chatbot />
                            </div>
                        } />
                        <Route path="/lounge-services" element={
                            <div className="dashboard-layout sidebar-collapsed">
                                <Sidebar collapsed={true} />
                                <main className="main-content">
                                    <PassengerServicesDashboard initialTab="lounge" />
                                </main>
                                <Chatbot />
                            </div>
                        } />
                        <Route path="/passenger-services" element={
                            <div className="dashboard-layout sidebar-collapsed">
                                <Sidebar collapsed={true} />
                                <main className="main-content">
                                    <PassengerServicesDashboard />
                                </main>
                                <Chatbot />
                            </div>
                        } />

                        {/* Dedicated Airport Display Routes (Flight Streaming + Ads) */}
                        <Route path="/flight-display" element={<AirportDisplayPage />} />
                        <Route path="/ad-video-signage" element={<AirportAdVideoSignage />} />
                        <Route path="/digital-signage" element={<AirportDigitalSignage />} />
                        <Route path="/flight-display/:type" element={<AirportDisplayPage />} />
                        <Route path="/flight-display/terminal/:terminalId" element={<AirportDisplayPage />} />

                        {/* Admin Display Management */}
                        <Route path="/ads-manager" element={
                            <div className="dashboard-layout">
                                <Sidebar />
                                <main className="main-content">
                                    <AdsManager />
                                </main>
                                <Chatbot />
                            </div>
                        } />

                        <Route path="/*" element={<AppContent />} />
                    </Routes>
                </AuthProvider>
            </SocketProvider>
        </NotificationProvider>
    </BrowserRouter>
);

export default App;

