import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaTerminal, FaKey } from 'react-icons/fa';

const PuzzleIntro = () => {
    const navigate = useNavigate();
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Riddle: What has keys but can't open locks? (Keyboard or Piano)
        if (answer.toLowerCase().includes('keyboard') || answer.toLowerCase().includes('piano')) {
            navigate('/puzzle-2');
        } else {
            setError(true);
            setTimeout(() => setError(false), 2000);
        }
    };

    return (
        <div className="flex items-center justify-center w-full min-h-[70vh] p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-[550px] w-full bg-white/70 backdrop-blur-[12px] rounded-[32px] p-10 md:p-12 border border-white/50 shadow-[0_20px_50px_rgba(15,23,42,0.06)] overflow-hidden relative"
            >
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 p-8 text-sky-500/10">
                    <FaTerminal size={120} />
                </div>

                <div className="flex flex-col items-center text-center relative z-10">
                    <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-500 mb-8 shadow-inner border border-sky-100">
                        <FaKey size={24} className="animate-pulse" />
                    </div>

                    <h2 className="text-[28px] md:text-[32px] font-extrabold text-slate-800 mb-4 font-poppins leading-tight">
                        Puzzle Phase <span className="text-sky-500">01</span>
                    </h2>

                    <p className="text-slate-500 text-[16px] mb-10 font-medium leading-relaxed">
                        "Before accessing the portfolio, solve this riddle."
                    </p>

                    <div className="bg-slate-50/80 p-8 rounded-2xl mb-10 border border-slate-100 w-full relative group">
                        <p className="text-slate-700 italic font-medium text-[18px]">
                            "I have keys but no locks. I have a space but no room. I allow you to enter but never leave. What am I?"
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                        <input
                            type="text"
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Type your answer..."
                            className={`w-full px-6 py-4 bg-white border ${error ? 'border-red-400 focus:ring-red-100' : 'border-slate-200 focus:border-sky-500 focus:ring-sky-100'} rounded-2xl focus:outline-none focus:ring-4 transition-all text-slate-800 font-bold placeholder:text-slate-300 shadow-sm`}
                        />

                        <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#0ea5e9', boxShadow: '0 8px 20px rgba(14, 165, 233, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            className="w-full py-4 bg-[#0f172a] text-white rounded-2xl font-black text-sm uppercase tracking-[3px] shadow-xl shadow-slate-100 transition-all font-poppins mt-2"
                        >
                            Authorize Entry
                        </motion.button>
                    </form>

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="mt-4 text-red-500 font-bold text-xs uppercase tracking-widest"
                            >
                                Decryption Failed • Try Again
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-50">
                    <div className="w-1/3 h-full bg-sky-500 transition-all duration-1000"></div>
                </div>
            </motion.div>
        </div>
    );
};

export default PuzzleIntro;
