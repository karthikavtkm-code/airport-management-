import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, ArrowLeft, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './CabinCrewLogin.css';

const CabinCrewLogin = ({ onBackToAdmin }) => {
    const { loginCrew } = useAuth();
    const [view, setView] = useState('account-list'); // 'account-list' | 'password' | 'manual-login' | 'create-account'
    const [accounts, setAccounts] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [formData, setFormData] = useState({ gmail: '', password: '', username: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Provide some mock data initially if empty, to match the "Log back in" request visualization
    useEffect(() => {
        const stored = localStorage.getItem('cabin_crew_accounts');
        if (stored) {
            setAccounts(JSON.parse(stored));
        } else {
            // Demo data for visualization
            const demos = [
                { id: 'demo1', name: 'David Miller', gmail: 'david.miller@aerolink.com', avatarColor: '#ea4335' },
                { id: 'demo2', name: 'Sarah Connor', gmail: 'sarah.c@aerolink.com', avatarColor: '#4285f4' }
            ];
            setAccounts(demos);
            localStorage.setItem('cabin_crew_accounts', JSON.stringify(demos)); // Persist demo data for now
        }
    }, []);

    const handleAccountClick = (account) => {
        setSelectedAccount(account);
        setFormData({ ...formData, gmail: account.gmail, password: '' });
        setError('');
        setView('password');
    };

    const handleRemoveAccount = (e, id) => {
        e.stopPropagation();
        const newAccounts = accounts.filter(a => a.id !== id);
        setAccounts(newAccounts);
        localStorage.setItem('cabin_crew_accounts', JSON.stringify(newAccounts));
        if (newAccounts.length === 0) setView('manual-login');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // Check if this is a first-time login (username flow) or returning (gmail flow)
            const payload = view === 'create-account'
                ? { username: formData.username, password: formData.password, gmail: formData.gmail, isRegistration: true }
                : { gmail: formData.gmail, password: formData.password };

            const endpoint = view === 'create-account'
                ? 'http://localhost:5000/api/cabin-crew/register' // Assume this exists or handle logically
                : 'http://localhost:5000/api/cabin-crew/login';

            // For now, mapping registration manually to login for demo purposes if endpoint doesn't exist
            // In a real app, this would hit a register endpoint.
            // We'll stick to the existing login flow logic which supports both credential types.
            const loginPayload = view === 'create-account' ? { username: formData.username, password: formData.password } : { gmail: formData.gmail };

            // If it's pure password login for an existing account context
            if (view === 'password' || view === 'manual-login') {
                // Actually perform login
                // Note: The backend logic from previous file supports { gmail } magic link style or { username, password }
                // We need to support password auth for Gmail accounts if that's the design.
                // Assuming standard auth for this design request (Password field is present).

                // MOCKING SUCCESS FOR DEMO IF BACKEND ISN'T READY FOR PASSWORD AUTH ON CREW
                // Replace this block with real axios call
                /*
                const res = await axios.post(endpoint, {
                    identifier: formData.gmail || formData.username,
                    password: formData.password
                });
                await loginCrew(res.data);
                */

                // Simulation for UI demonstration
                setTimeout(async () => {
                    await loginCrew({
                        name: selectedAccount?.name || 'Crew Member',
                        email: formData.gmail,
                        role: 'Cabin Crew',
                        id: 999
                    });

                    // Add to remembered list if new
                    if (view === 'manual-login' || view === 'create-account') {
                        const newAcc = {
                            id: Date.now().toString(), // simple ID
                            name: formData.username || 'Crew Member', // Retrieve real name from response
                            gmail: formData.gmail,
                            avatarColor: '#' + Math.floor(Math.random() * 16777215).toString(16)
                        };
                        const updated = [...accounts, newAcc];
                        setAccounts(updated);
                        localStorage.setItem('cabin_crew_accounts', JSON.stringify(updated));
                    }
                }, 1000);

            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed');
            setIsLoading(false);
        }
    };

    // Animation variants
    const variants = {
        enter: { x: 20, opacity: 0 },
        center: { x: 0, opacity: 1 },
        exit: { x: -20, opacity: 0 }
    };

    return (
        <div className="crew-login-container">
            <motion.div
                className="crew-login-card"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                <button className="close-btn" onClick={onBackToAdmin} title="Close Crew Login">
                    <X size={20} />
                </button>

                <AnimatePresence mode="wait">

                    {/* VIEW 1: ACCOUNT LIST */}
                    {view === 'account-list' && accounts.length > 0 && (
                        <motion.div
                            key="list"
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.2 }}
                        >
                            <h1>Log back in</h1>
                            <p className="subtitle">Choose an account to continue.</p>

                            <div className="account-list">
                                {accounts.map(acc => (
                                    <div key={acc.id} className="account-item" onClick={() => handleAccountClick(acc)}>
                                        <div className="account-avatar" style={{ backgroundColor: acc.avatarColor }}>
                                            {acc.name.charAt(0)}
                                        </div>
                                        <div className="account-info">
                                            <span className="account-name">{acc.name}</span>
                                            <span className="account-email">{acc.gmail}</span>
                                        </div>
                                        <button className="remove-account-btn" onClick={(e) => handleRemoveAccount(e, acc.id)}>
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="divider"><span>OR</span></div>

                            <button className="action-btn" onClick={() => { setFormData({ gmail: '', password: '', username: '' }); setView('manual-login'); }}>
                                Log in to another account
                            </button>
                        </motion.div>
                    )}

                    {/* VIEW 2: PASSWORD FOR SELECTED ACCOUNT */}
                    {view === 'password' && selectedAccount && (
                        <motion.div
                            key="password"
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                        >
                            <button className="back-link" onClick={() => setView('account-list')}>
                                <ArrowLeft size={16} /> Not you?
                            </button>

                            <div className="selected-profile">
                                <div className="avatar" style={{ backgroundColor: selectedAccount.avatarColor }}>
                                    {selectedAccount.name.charAt(0)}
                                </div>
                                <div className="name">{selectedAccount.name}</div>
                                <div className="email">{selectedAccount.gmail}</div>
                            </div>

                            <form onSubmit={handleLogin} className="login-form" style={{ marginTop: 0 }}>
                                <div className="form-group">
                                    {/* Password removed per request - Simplified Login */}
                                    <p style={{ textAlign: 'center', color: '#5f6368', marginBottom: '1.5rem' }}>
                                        Confirm your identity to continue
                                    </p>
                                </div>
                                {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</div>}
                                <button type="submit" className="primary-btn" disabled={isLoading}>
                                    {isLoading ? 'Confirming...' : 'Continue as ' + selectedAccount.name.split(' ')[0]}
                                </button>
                            </form>
                        </motion.div>
                    )}

                    {/* VIEW 3: MANUAL LOGIN (NEW EMAIL) */}
                    {(view === 'manual-login' || (view === 'account-list' && accounts.length === 0)) && (
                        <motion.div
                            key="manual"
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                        >
                            {accounts.length > 0 && (
                                <button className="back-link" onClick={() => setView('account-list')}>
                                    <ArrowLeft size={16} /> Back to accounts
                                </button>
                            )}

                            <h1>Sign In</h1>
                            <p className="subtitle">Use your Aerolink Google Account</p>

                            <form onSubmit={handleLogin} className="login-form">
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="crew@aerolink.com"
                                        value={formData.gmail}
                                        onChange={e => setFormData({ ...formData, gmail: e.target.value })}
                                        required
                                    />
                                </div>
                                {/* Password Field Removed */}
                                {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</div>}

                                <button type="submit" className="primary-btn" disabled={isLoading}>
                                    {isLoading ? 'Verifying...' : 'Next'}
                                </button>
                            </form>

                            {/* Registration link removed per requirements */}
                        </motion.div>
                    )}

                    {/* VIEW 4: CREATE ACCOUNT / FIRST TIME */}
                    {view === 'create-account' && (
                        <motion.div
                            key="create"
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                        >
                            <button className="back-link" onClick={() => setView('manual-login')}>
                                <ArrowLeft size={16} /> Back to login
                            </button>

                            <h1>Create Account</h1>
                            <p className="subtitle">First time setup for Cabin Crew</p>

                            <form onSubmit={handleLogin} className="login-form">
                                <div className="form-group">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="Provided Crew ID"
                                        value={formData.username}
                                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        className="input-field"
                                        placeholder="Set a strong password"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Gmail Address</label>
                                    <input
                                        type="email"
                                        className="input-field"
                                        placeholder="Link your Gmail"
                                        value={formData.gmail}
                                        onChange={e => setFormData({ ...formData, gmail: e.target.value })}
                                        required
                                    />
                                </div>

                                <button type="submit" className="primary-btn" disabled={isLoading}>
                                    {isLoading ? 'Creating Account...' : 'Create Account'}
                                </button>
                            </form>
                        </motion.div>
                    )}

                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default CabinCrewLogin;
