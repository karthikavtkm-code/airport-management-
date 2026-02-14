import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShieldAlt } from 'react-icons/fa';
import NavPuzzleOverlay from './NavPuzzleOverlay';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isGateOpen, setIsGateOpen] = useState(false);

    // Hide Navbar on Landing Page (/), Intro Page (/intro), and Final Page (/final)
    if (location.pathname === '/' || location.pathname === '/final' || location.pathname === '/intro') return null;

    const navItems = [
        { name: 'Home', path: '/home' },
        { name: 'About', path: '/about' },
        { name: 'Learning', path: '/learning' },
        { name: 'Certifications', path: '/certifications' },
        { name: 'Skills', path: '/skills' },
        { name: 'Projects', path: '/projects' },
        { name: 'Connect', path: '/contact' },
    ];

    const handleNavClick = (e, path) => {
        if (path === '/projects') {
            e.preventDefault();
            setIsGateOpen(true);
        }
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-[60] px-6 py-3 flex justify-center pointer-events-none">
            <motion.nav
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto bg-white/70 backdrop-blur-[20px] px-8 py-3.5 rounded-[32px] border border-white/50 shadow-[0_15px_35px_rgba(0,0,0,0.05)] flex items-center gap-2 md:gap-4 transition-all"
            >
                {/* Visual System Logo/Icon */}
                <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center text-white mr-4 shadow-lg">
                    <FaShieldAlt size={14} />
                </div>

                <div className="flex items-center gap-6 md:gap-8">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            onClick={(e) => handleNavClick(e, item.path)}
                            className={({ isActive }) => `
                                text-[12px] font-black uppercase tracking-[2px] transition-all duration-300 relative group
                                ${isActive
                                    ? 'text-sky-500'
                                    : 'text-slate-400 hover:text-slate-800'}
                            `}
                        >
                            {({ isActive }) => (
                                <>
                                    {item.name}
                                    {/* Sub-pixel Indicator */}
                                    <AnimatePresence>
                                        {isActive && (
                                            <motion.span
                                                layoutId="active-dot"
                                                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-sky-500 rounded-full shadow-[0_0_8px_rgba(14,165,233,0.8)]"
                                            />
                                        )}
                                    </AnimatePresence>

                                    {/* Hover Underline */}
                                    <span className={`absolute -bottom-1 left-0 h-[2px] bg-slate-200 rounded-full transition-all duration-300 w-0 group-hover:w-full opacity-0 group-hover:opacity-100 ${isActive ? 'hidden' : ''}`} />
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </motion.nav>

            {/* Global Nav Gate */}
            <NavPuzzleOverlay
                isOpen={isGateOpen}
                onClose={() => setIsGateOpen(false)}
            />
        </header>
    );
};

export default Navbar;
