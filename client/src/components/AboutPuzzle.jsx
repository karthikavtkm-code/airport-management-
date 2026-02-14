import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaLockOpen, FaMicrochip } from 'react-icons/fa';

const AboutPuzzle = () => {
    const navigate = useNavigate();
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Equation: (8 + 4) * 2 = 24
        // Problem: 8 ? 4 ? 2 = 24
        // Answer: + * (or just * since 8 * 4 * 2 = 64, so it must be 12 * 2)
        // Let's use a word-based logic: "Code" backwards is "edoC".
        // Problem: System Encryption: [3, 15, 4, 5] -> CODE. What is [8, 5, 12, 12, 15]?
        if (answer.toLowerCase() === 'hello') {
            navigate('/about');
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
                    <FaMicrochip size={120} />
                </div>

                <div className="flex flex-col items-center text-center relative z-10">
                    <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-500 mb-8 shadow-inner border border-sky-100">
                        <FaLockOpen size={24} className="animate-pulse" />
                    </div>

                    <h2 className="text-[28px] md:text-[32px] font-extrabold text-slate-800 mb-4 font-poppins leading-tight">
                        Puzzle Phase <span className="text-sky-500">03</span>
                    </h2>

                    <p className="text-slate-500 text-[15px] mb-10 font-medium leading-relaxed max-w-[400px]">
                        "Final decryption required. Translate the numeric cipher to unlock the bio."
                    </p>

                    <div className="bg-slate-900/95 p-10 rounded-[24px] mb-10 w-full shadow-2xl border border-slate-700 font-mono text-center">
                        <div className="text-sky-400 text-sm mb-4 tracking-[4px] uppercase opacity-50">Reference: A=1, B=2, C=3...</div>
                        <div className="text-white text-3xl font-black tracking-[12px]">
                            8, 5, 12, 12, 15
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                        <input
                            type="text"
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Input Plaintext..."
                            className={`w-full px-6 py-4 bg-white border ${error ? 'border-red-400' : 'border-slate-200 focus:border-sky-500'} rounded-2xl focus:outline-none focus:ring-4 focus:ring-sky-100 transition-all text-slate-800 font-bold placeholder:text-slate-300 shadow-sm text-center tracking-[2px] uppercase`}
                        />

                        <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#0ea5e9', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            className="w-full py-4 bg-[#0f172a] text-white rounded-2xl font-black text-sm uppercase tracking-[3px] shadow-xl shadow-slate-100 transition-all font-poppins mt-2"
                        >
                            Final Verification
                        </motion.button>
                    </form>

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="mt-6 text-red-500 font-bold text-xs uppercase tracking-widest text-center w-full"
                            >
                                Decryption Failed • Try Again
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100">
                    <div className="w-full h-full bg-sky-500 transition-all duration-1000"></div>
                </div>
            </motion.div>
        </div>
    );
};

export default AboutPuzzle;
