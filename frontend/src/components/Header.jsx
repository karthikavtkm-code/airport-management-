import React from 'react';
import { Plane, LogOut, User, Bell, Settings, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header className="global-header">
            <div className="header-left">
                <div className="logo-minimal">
                    <div className="logo-icon">
                        <Plane size={20} />
                    </div>
                    <span>AeroLink</span>
                </div>
                <div className="header-search">
                    <Search size={16} />
                    <input type="text" placeholder="Search system resources..." />
                </div>
            </div>

            <div className="header-right">
                <div className="header-actions-group">
                    <button className="icon-btn-header" title="Notifications">
                        <Bell size={18} />
                        <span className="notification-dot"></span>
                    </button>
                    <button className="icon-btn-header" title="Settings">
                        <Settings size={18} />
                    </button>
                </div>

                <div className="user-profile-summary">
                    <div className="user-info">
                        <span className="user-name">{user?.username}</span>
                        <span className="user-role-badge">{user?.role}</span>
                    </div>
                    <div className="user-avatar">
                        {user?.username?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <button className="logout-trigger" onClick={logout} title="Sign Out">
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
