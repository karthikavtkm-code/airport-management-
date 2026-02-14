import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaLock, FaCheckCircle, FaTimesCircle, FaShieldAlt } from 'react-icons/fa';

const PUZZLES = [
    {
        id: 1,
        type: 'Riddle',
        question: '"I have keys but no locks. I have a space but no room. I allow you to enter but never leave. What am I?"',
        answer: 'keyboard',
        hint: 'Input device'
    },
    {
        id: 2,
        type: 'Decryption',
        question: 'System Encryption: [8, 5, 12, 12, 15] (A=1, B=2...)',
        answer: 'hello',
        hint: 'A greeting'
    },
    {
        id: 3,
        type: 'Sequence',
        question: 'Complete the sequence: 2, 4, 8, 16, ?',
        answer: '32',
        hint: 'Powers of 2'
    },
    {
        id: 4,
        type: 'Knowledge',
        question: 'Which HTML tag is used for the largest heading?',
        answer: 'h1',
        hint: 'Heading level 1'
    }
];

const ProjectPuzzleOverlay = ({ isOpen, onSuccess, onClose }) => {
    const [selectedPuzzle, setSelectedPuzzle] = useState(null);
    const [input, setInput] = useState('');
    const [status, setStatus] = useState('idle'); // idle, checking, success, error
    const [shake, setShake] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const randomPuzzle = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
            setSelectedPuzzle(randomPuzzle);
            setInput('');
            setStatus('idle');
        }
    }, [isOpen]);

    const handleVerify = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        setStatus('checking');

        setTimeout(() => {
            if (input.toLowerCase().trim() === selectedPuzzle.answer) {
                setStatus('success');
                setTimeout(() => {
                    onSuccess();
                }, 1500);
            } else {
                setStatus('error');
                setShake(true);
                setTimeout(() => setShake(false), 500);
                setTimeout(() => setStatus('idle'), 2000);
            }
        }, 800);
    };

    if (!selectedPuzzle && isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 pointer-events-auto">
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/60 backdrop-blur-[10px]"
                        onClick={onClose}
                    />

                    {/* Puzzle Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            x: shake ? [-10, 10, -10, 10, 0] : 0
                        }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{
                            duration: 0.4,
                            x: { duration: 0.4, ease: "linear" }
                        }}
                        className="relative max-w-[420px] w-full bg-white rounded-[24px] p-8 md:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.1)] border border-slate-100 flex flex-col items-center overflow-hidden"
                    >
                        {/* Header */}
                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-sky-500 mb-8 shadow-inner border border-sky-100/50">
                            <FaShieldAlt size={24} className={status === 'checking' ? 'animate-pulse' : ''} />
                        </div>

                        <div className="text-center w-full">
                            <h3 className="text-2xl font-black text-[#111827] mb-2 font-poppins tracking-tight">Access Verification</h3>
                            <p className="text-[#6B7280] text-sm font-medium mb-8 uppercase tracking-widest opacity-60">Module: {selectedPuzzle?.type}</p>

                            {/* Question Box */}
                            <div className="bg-slate-50 p-7 rounded-[20px] border border-slate-100 mb-8 relative group overflow-hidden">
                                <p className="text-[#111827] text-lg font-bold leading-relaxed font-inter relative z-10">
                                    {selectedPuzzle?.question}
                                </p>
                                <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                            </div>

                            {/* Status Feedback */}
                            <AnimatePresence mode="wait">
                                {status === 'success' && (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="flex flex-col items-center gap-2 mb-6"
                                    >
                                        <FaCheckCircle className="text-emerald-500" size={32} />
                                        <div className="text-emerald-600 font-black text-xs uppercase tracking-[3px]">Access Granted ✔</div>
                                        <div className="text-slate-400 text-[10px] font-bold">Loading Project...</div>
                                    </motion.div>
                                )}
                                {status === 'error' && (
                                    <motion.div
                                        key="error"
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="flex flex-col items-center gap-2 mb-6"
                                    >
                                        <FaTimesCircle className="text-rose-500" size={32} />
                                        <div className="text-rose-600 font-black text-xs uppercase tracking-[3px]">Access Denied ❌</div>
                                        <div className="text-slate-400 text-[10px] font-bold">Try Again</div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Input Form */}
                            {status !== 'success' && (
                                <form onSubmit={handleVerify} className="w-full space-y-4">
                                    <input
                                        type="text"
                                        autoFocus
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Type your answer..."
                                        className={`w-full px-6 py-4 bg-slate-50 border-2 ${status === 'error' ? 'border-rose-100 ring-rose-50' : 'border-slate-100 focus:border-sky-500 focus:ring-sky-50'} rounded-xl focus:outline-none focus:ring-4 transition-all text-slate-800 font-bold text-center placeholder:text-slate-300 placeholder:font-medium`}
                                    />

                                    <motion.button
                                        whileHover={{ scale: 1.02, boxShadow: '0 10px 25px rgba(14, 165, 233, 0.3)' }}
                                        whileTap={{ scale: 0.98 }}
                                        disabled={status === 'checking' || !input}
                                        type="submit"
                                        className="w-full py-4 bg-gradient-to-r from-[#0ea5e9] to-[#2563eb] text-white rounded-xl font-black text-xs uppercase tracking-[4px] shadow-lg transition-all flex items-center justify-center gap-3"
                                    >
                                        {status === 'checking' ? 'Validating...' : 'Verify Access'}
                                    </motion.button>
                                </form>
                            )}
                        </div>

                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="mt-8 text-slate-400 text-[10px] font-black uppercase tracking-[2px] hover:text-slate-600 transition-colors"
                        >
                            Cancel Request
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ProjectPuzzleOverlay;
