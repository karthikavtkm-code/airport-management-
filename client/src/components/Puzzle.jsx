import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { FaLock, FaKey, FaBraille, FaInfinity, FaMicrochip, FaTerminal, FaCode, FaUnlockAlt, FaShieldAlt } from 'react-icons/fa';
import { useGame } from '../context/GameContext';

const PUZZLE_DATA = {
    '1': {
        title: "Welcome Gate",
        icon: FaKey,
        question: '"I have keys but no locks. I have a space but no room. I allow you to enter but never leave. What am I?"',
        answer: 'keyboard',
        hint: 'You are using it right now.',
        nextPath: '/home',
        clearance: "Grade-01"
    },
    '2': {
        title: "Bio Decryption",
        icon: FaBraille,
        question: "System Encryption: [8, 5, 12, 12, 15] -> Translate numbers to alphabets (A=1, B=2...)",
        answer: 'hello',
        hint: 'A standard greeting.',
        nextPath: '/about',
        clearance: "Grade-02"
    },
    '3': {
        title: "Logic Progression",
        icon: FaInfinity,
        question: "Complete the Sequence: 2, 4, 8, 16, ?",
        answer: '32',
        hint: 'Double the previous number.',
        nextPath: '/learning',
        clearance: "Grade-03"
    },
    '4': {
        title: "Memory Access",
        icon: FaMicrochip,
        question: "What is 1010 in decimal form?",
        answer: '10',
        hint: 'Binary weights: 8, 4, 2, 1.',
        nextPath: '/certifications',
        clearance: "Grade-04"
    },
    '5': {
        title: "Core Architecture",
        icon: FaCode,
        question: "Which HTML tag is used for the largest heading?",
        answer: 'h1',
        hint: 'Heads up! It is a pair of characters.',
        nextPath: '/skills',
        clearance: "Grade-05"
    },
    '6': {
        title: "Data Blueprint",
        icon: FaTerminal,
        question: "In SQL, what keyword is used to retrieve data?",
        answer: 'select',
        hint: 'Choose your data.',
        nextPath: '/projects',
        clearance: "Grade-06"
    },
    '7': {
        title: "Final Handshake",
        icon: FaLock,
        question: "What 'protocol' do we use for secure web communication? (4 letters)",
        answer: 'https',
        hint: 'HTTP with security.',
        nextPath: '/contact',
        clearance: "Grade-07"
    }
};

const Puzzle = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { unlockLevel } = useGame();
    const [input, setInput] = useState('');
    const [error, setError] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [isThinking, setIsThinking] = useState(false);

    const puzzle = PUZZLE_DATA[id];

    if (!puzzle) {
        return <div className="text-white">Invalid Puzzle ID</div>;
    }

    const Icon = puzzle.icon;

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsThinking(true);

        setTimeout(() => {
            if (input.toLowerCase().trim() === puzzle.answer) {
                unlockLevel(parseInt(id));
                navigate(puzzle.nextPath);
            } else {
                setError(true);
                setIsThinking(false);
                setTimeout(() => setError(false), 2000);
            }
        }, 800);
    };

    return (
        <div className="flex items-center justify-center w-full h-full p-4 relative overflow-hidden">
            {/* Background Texture Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px)`,
                    backgroundSize: '32px 32px'
                }}>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-[500px] w-full system-card rounded-[32px] p-6 md:p-8 relative overflow-hidden flex flex-col items-center shadow-2xl"
            >
                {/* Visual Accent - Large Floating Icon */}
                <div className="absolute -top-10 -right-10 p-8 text-sky-500/5 rotate-12 pointer-events-none">
                    <Icon size={180} />
                </div>

                {/* Header Status */}
                <div className="flex items-center justify-between w-full mb-6 relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center text-sky-500 shadow-inner border border-sky-100/50">
                            <Icon size={18} className={isThinking ? "animate-spin" : "animate-flicker"} />
                        </div>
                        <div className="text-left">
                            <h4 className="text-[9px] font-black text-sky-500 uppercase tracking-[3px] leading-tight mb-0.5">Decryption Phase</h4>
                            <h2 className="text-lg font-black text-slate-800 font-poppins tracking-tight leading-tight">{puzzle.title}</h2>
                        </div>
                    </div>
                </div>

                {/* The Puzzle Box */}
                <div className="w-full relative z-10 mb-6 group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-sky-500/20 to-blue-500/20 rounded-[24px] blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative bg-slate-900 p-8 md:p-10 rounded-[24px] border border-slate-800 shadow-2xl overflow-hidden min-h-[160px] flex flex-col justify-center">
                        {/* Interactive scanline */}
                        <div className="scanline"></div>

                        <div className="flex items-center gap-3 mb-5 opacity-30">
                            <FaTerminal className="text-sky-500" size={10} />
                            <span className="text-[9px] font-bold text-sky-400 uppercase tracking-[3px]">System Input Detected</span>
                            <div className="flex-1 h-[1px] bg-sky-800"></div>
                        </div>

                        <p className="text-white text-[17px] md:text-[19px] font-medium leading-relaxed font-inter tracking-wide opacity-90 group-hover:opacity-100 transition-opacity text-center">
                            {puzzle.question}
                        </p>
                    </div>
                </div>

                {/* Input Controls */}
                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5 relative z-10">
                    <div className="relative">
                        <input
                            type="text"
                            disabled={isThinking}
                            autoFocus
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type response..."
                            className={`w-full px-6 py-4 bg-white/50 border-2 ${error ? 'border-red-400 ring-red-100 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-slate-100 focus:border-sky-500 focus:ring-sky-100'} rounded-xl focus:outline-none focus:ring-8 transition-all text-slate-800 font-bold placeholder:text-slate-300 shadow-sm text-center text-base tracking-[2px] uppercase`}
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02, backgroundColor: '#0284c7' }}
                        whileTap={{ scale: 0.98 }}
                        disabled={isThinking || !input}
                        type="submit"
                        className={`w-full py-4 ${isThinking ? 'bg-slate-400 pointer-events-none' : 'bg-slate-900'} text-white rounded-[18px] font-black text-sm uppercase tracking-[4px] shadow-2xl transition-all font-poppins flex items-center justify-center gap-3 group hover:shadow-sky-200/50`}
                    >
                        {isThinking ? (
                            <>
                                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Authenticating...
                            </>
                        ) : (
                            <>
                                <FaShieldAlt className="opacity-50" size={12} />
                                Authorize Entry
                            </>
                        )}
                    </motion.button>
                </form>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="mt-6 flex flex-col items-center gap-2"
                        >
                            <span className="text-red-500 font-black text-xs uppercase tracking-[3px] animate-pulse">
                                Access Denied • Verification Failed
                            </span>
                            <div className="w-20 h-0.5 bg-red-100 rounded-full"></div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Hint System */}
                <div className="mt-8 w-full pt-6 border-t border-slate-100 flex flex-col items-center relative z-10">
                    <button
                        onClick={() => setShowHint(!showHint)}
                        className="text-slate-400 text-[11px] font-black uppercase tracking-[4px] hover:text-sky-500 transition-all flex items-center gap-3 group"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-sky-400 transition-colors"></span>
                        {showHint ? 'System Hint Active' : 'Request Mission Hint'}
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-sky-400 transition-colors"></span>
                    </button>

                    <AnimatePresence>
                        {showHint && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-3 px-6 py-2 bg-sky-50/50 rounded-xl border border-sky-100 text-sky-600 text-[13px] font-bold italic text-center w-full"
                            >
                                {puzzle.hint}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Progress Bar (Bottom Locked) */}
                <div className="absolute bottom-0 left-0 w-full h-1.5 bg-slate-100">
                    <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: `${(parseInt(id) / 7) * 100}%` }}
                        className="h-full bg-gradient-to-r from-sky-400 to-blue-600 transition-all duration-1000 relative"
                    >
                        <div className="absolute top-0 right-0 w-8 h-full bg-white/30 blur-sm"></div>
                    </motion.div>
                </div>
            </motion.div>

            {/* Stage Counter (Visual Decor) */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-8 opacity-20 pointer-events-none font-black text-slate-300 text-[14px] uppercase tracking-[8px]">
                <span>Phase 0{id}</span>
                <div className="w-12 h-[1px] bg-slate-300"></div>
                <span>Module Locked</span>
            </div>
        </div>
    );
};

export default Puzzle;
