import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaCode } from 'react-icons/fa';

const PuzzleChallenge = () => {
    const navigate = useNavigate();
    const [sequence, setSequence] = useState(['', '', '', '']);
    const [error, setError] = useState(false);
    const correctSequence = ['2', '4', '8', '16']; // Powers of 2

    const handleInput = (index, value) => {
        const newSequence = [...sequence];
        newSequence[index] = value;
        setSequence(newSequence);
    };

    const verify = () => {
        if (sequence.every((val, i) => val === correctSequence[i])) {
            navigate('/home');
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
                    <FaCode size={120} />
                </div>

                <div className="flex flex-col items-center text-center relative z-10">
                    <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-500 mb-8 shadow-inner border border-sky-100">
                        <FaShieldAlt size={24} className="animate-spin-slow" />
                    </div>

                    <h2 className="text-[28px] md:text-[32px] font-extrabold text-slate-800 mb-4 font-poppins leading-tight">
                        Puzzle Phase <span className="text-sky-500">02</span>
                    </h2>

                    <p className="text-slate-500 text-[15px] mb-10 font-medium leading-relaxed max-w-[400px]">
                        "Complete the logical sequence to verify your system clearance."
                    </p>

                    <div className="bg-slate-900/95 p-10 rounded-[24px] mb-10 w-full shadow-2xl relative group border border-slate-700">
                        <div className="flex items-center justify-center gap-4">
                            <span className="text-sky-400 font-black text-2xl">2</span>
                            <span className="text-slate-600 text-xl font-bold">→</span>
                            <div className="flex gap-3">
                                {sequence.map((val, i) => (
                                    <input
                                        key={i}
                                        type="text"
                                        maxLength="2"
                                        value={val}
                                        onChange={(e) => handleInput(i, e.target.value)}
                                        className="w-14 h-14 bg-slate-800 border-2 border-slate-700 rounded-xl text-center text-white font-black text-xl focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500/10 transition-all"
                                        placeholder="?"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="w-full flex flex-col gap-4">
                        <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#0ea5e9', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={verify}
                            className="w-full py-4 bg-[#0f172a] text-white rounded-2xl font-black text-sm uppercase tracking-[3px] shadow-xl shadow-slate-100 transition-all font-poppins"
                        >
                            Execute Verification
                        </motion.button>

                        <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-2">
                            Hint: Progression x2
                        </p>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="mt-6 text-red-500 font-bold text-xs uppercase tracking-widest"
                            >
                                Sequence Invalide • Try Again
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100">
                    <div className="w-2/3 h-full bg-sky-500 transition-all duration-1000"></div>
                </div>
            </motion.div>
        </div>
    );
};

export default PuzzleChallenge;
