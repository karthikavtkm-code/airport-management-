import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaLock, FaCheckCircle, FaExclamationCircle, FaShieldAlt, FaArrowRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

const PUZZLES = [
    {
        id: 1,
        title: "Sequence Identification",
        question: "2, 4, 8, 16, ?",
        answer: "32"
    },
    {
        id: 2,
        title: "Binary Translation",
        question: "What is 1010 in decimal?",
        answer: "10"
    },
    {
        id: 3,
        title: "ASCII Extraction",
        question: "System Encryption: [8,5,12,12,15] (Match word)",
        answer: "hello"
    }
];

const NavPuzzleOverlay = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const { unlockLevel } = useGame();
    const [selectedPuzzle, setSelectedPuzzle] = useState(null);
    const [input, setInput] = useState('');
    const [status, setStatus] = useState('idle'); // idle, checking, success, error
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const random = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
            setSelectedPuzzle(random);
            setInput('');
            setStatus('idle');
            setIsRedirecting(false);
        }
    }, [isOpen]);

    const handleVerify = (e) => {
        e.preventDefault();
        if (!input.trim() || status === 'success') return;

        setStatus('checking');

        setTimeout(() => {
            if (input.toLowerCase().trim() === selectedPuzzle.answer.toLowerCase()) {
                setStatus('success');
                setIsRedirecting(true);
                unlockLevel(6); // Unlock Projects Level
                setTimeout(() => {
                    navigate('/projects');
                    onClose();
                }, 1200);
            } else {
                setStatus('error');
                setTimeout(() => setStatus('idle'), 1000);
            }
        }, 800);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-auto">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/60 backdrop-blur-[12px]"
                        onClick={onClose}
                    />

                    {/* Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            x: status === 'error' ? [0, -10, 10, -10, 10, 0] : 0
                        }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{
                            type: status === 'error' ? "spring" : "tween",
                            duration: status === 'error' ? 0.4 : 0.5
                        }}
                        className="relative max-w-[420px] w-full bg-white rounded-[24px] p-8 md:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.1)] border border-slate-100 flex flex-col items-center overflow-hidden"
                    >
                        {/* Status Layers */}
                        <AnimatePresence mode="wait">
                            {status === 'success' ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center text-center space-y-4 py-4"
                                >
                                    <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-2">
                                        <FaCheckCircle size={40} className="animate-bounce" />
                                    </div>
                                    <div>
                                        <h3 className="text-[20px] font-bold text-slate-800">Access Granted ✔</h3>
                                        <p className="text-slate-500 font-medium">Redirecting to Project Vault...</p>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="puzzle"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="w-full flex flex-col items-center"
                                >
                                    {/* Security Badge */}
                                    <div className="bg-sky-50 px-4 py-1.5 rounded-full flex items-center gap-2 border border-sky-100 mb-6">
                                        <FaShieldAlt className="text-sky-500" size={12} />
                                        <span className="text-[11px] font-black tracking-widest text-sky-600 uppercase">Security Level 3</span>
                                    </div>

                                    {/* Header */}
                                    <div className="text-center mb-8">
                                        <h2 className="text-[24px] font-extrabold text-slate-800 mb-2 font-poppins">Authentication Required</h2>
                                        <p className="text-slate-400 text-[14px] font-medium leading-relaxed uppercase tracking-wide">
                                            Project Vault is encrypted.<br />
                                            Solve the verification challenge to continue.
                                        </p>
                                    </div>

                                    {/* Challenge Area */}
                                    {selectedPuzzle && (
                                        <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 flex flex-col items-center relative overflow-hidden group">
                                            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-sky-400/30 to-transparent"></div>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[3px] mb-4">Challenge Type: {selectedPuzzle.title}</span>
                                            <span className="text-[20px] md:text-[22px] font-black text-slate-800 tracking-tight font-mono text-center">
                                                {selectedPuzzle.question}
                                            </span>
                                        </div>
                                    )}

                                    {/* Input Section */}
                                    <form onSubmit={handleVerify} className="w-full space-y-4">
                                        <div className="relative group">
                                            <input
                                                autoFocus
                                                type="text"
                                                value={input}
                                                onChange={(e) => setInput(e.target.value)}
                                                placeholder="Enter your answer..."
                                                disabled={status === 'checking' || status === 'success'}
                                                className={`w-full bg-white border ${status === 'error' ? 'border-red-200' : 'border-slate-200'} h-[56px] px-6 rounded-2xl text-[15px] font-bold text-slate-800 placeholder:text-slate-300 placeholder:font-medium focus:outline-none focus:ring-4 focus:ring-sky-500/10 focus:border-sky-400 transition-all shadow-sm`}
                                            />
                                            {status === 'error' && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-red-400 flex items-center gap-2">
                                                    <span className="text-[11px] font-bold tracking-tight">Access Denied ❌</span>
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={status === 'checking' || status === 'success' || !input.trim()}
                                            className="w-full h-[56px] bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white rounded-2xl text-[14px] font-black uppercase tracking-[2px] shadow-lg shadow-slate-200/50 hover:shadow-sky-200/50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 group hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            {status === 'checking' ? (
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            ) : (
                                                <>
                                                    Verify Access
                                                    <FaArrowRight className="transition-transform group-hover:translate-x-1" size={14} />
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Decoration */}
                        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-sky-50 rounded-full opacity-30 blur-3xl pointer-events-none"></div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default NavPuzzleOverlay;
