import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaChevronDown } from 'react-icons/fa';

/**
 * LANDING COMPONENT (Final Re-Design)
 * Specifications:
 * - 100vh (Full Viewport Fit)
 * - Overflow Hidden (No scrollbar)
 * - Large AI Image on RIGHT
 * - Text Content on LEFT
 * - Bottom Arrow Indicator
 */
const Landing = () => {
    const navigate = useNavigate();
    const [showGoodbye, setShowGoodbye] = useState(false);

    const handleYes = () => {
        navigate('/intro');
    };

    const handleNo = () => {
        setShowGoodbye(true);
    };

    return (
        <div className="h-screen w-full flex items-center justify-center p-6 bg-[#f8fbff] overflow-hidden relative">
            {/* Subtle background texture */}
            <div className="fixed inset-0 opacity-[0.04] pointer-events-none z-0"
                style={{
                    backgroundImage: 'radial-gradient(#94a3b8 1.2px, transparent 1.2px)',
                    backgroundSize: '40px 40px'
                }}
            />

            <AnimatePresence mode="wait">
                {!showGoodbye ? (
                    <motion.div
                        key="final-welcome-card"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -20 }}
                        transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
                        className="relative z-10 max-w-[1100px] w-full flex flex-col md:flex-row items-center justify-between gap-12 lg:gap-24"
                    >
                        {/* LEFT SECTION: Text (Strict Left Alignment) */}
                        <div className="w-full md:w-[45%] flex flex-col items-start text-left order-2 md:order-1">
                            {/* AI Ready Badge */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 }}
                                className="bg-sky-50 px-5 py-2 rounded-full border border-sky-100/50 flex items-center gap-3 mb-8 shadow-sm"
                            >
                                <div className="relative flex items-center justify-center">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                                    <span className="absolute w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                                </div>
                                <span className="text-[11px] font-black text-sky-700 uppercase tracking-[3px]">AI Assistant Ready</span>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                                className="text-[54px] lg:text-[72px] font-black text-slate-800 leading-tight font-poppins mb-6"
                            >
                                Hi 👋 <span className="text-slate-700">Hello!</span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.7 }}
                                className="text-[24px] lg:text-[28px] font-semibold text-slate-500 mb-14 leading-relaxed font-poppins"
                            >
                                Did you want to see my <span className="text-sky-500 font-extrabold relative inline-block">
                                    portfolio?
                                    <span className="absolute bottom-1 left-0 w-full h-1 bg-sky-200/50 -z-10" />
                                </span>
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                                className="flex items-center gap-6 w-full"
                            >
                                <motion.button
                                    whileHover={{ scale: 1.05, y: -3, boxShadow: '0 20px 40px rgba(37, 99, 235, 0.25)' }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleYes}
                                    className="px-12 py-5 bg-gradient-to-r from-blue-600 to-sky-500 text-white rounded-[24px] font-black text-[15px] uppercase tracking-[4px] flex items-center gap-4 shadow-xl shadow-blue-500/20 transition-all border border-blue-400/20"
                                >
                                    <span>YES</span>
                                    <FaArrowRight size={14} />
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05, backgroundColor: 'white', borderColor: '#cbd5e1' }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleNo}
                                    className="px-12 py-5 bg-white/40 backdrop-blur-md border-2 border-slate-100 text-slate-400 rounded-[24px] font-black text-[15px] uppercase tracking-[4px] transition-all"
                                >
                                    NO
                                </motion.button>
                            </motion.div>
                        </div>

                        {/* RIGHT SECTION: Large AI Image */}
                        <div className="w-full md:w-[50%] flex items-center justify-center order-1 md:order-2">
                            <motion.div
                                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                transition={{ delay: 0.4, duration: 1 }}
                                className="relative group p-4"
                            >
                                {/* Large Image Container */}
                                <div className="relative w-72 h-72 md:w-[450px] md:h-[450px] lg:w-[520px] lg:h-[520px] bg-white/40 backdrop-blur-[24px] rounded-[52px] overflow-hidden shadow-[0_50px_120px_-30px_rgba(186,230,253,0.6)] border border-white flex items-center justify-center">
                                    <img
                                        src="https://images.unsplash.com/photo-1546776230-bb86256870ce?q=80&w=800&auto=format&fit=crop"
                                        alt="Modern Futuristic AI Robot"
                                        className="w-full h-full object-cover grayscale-[0.05] group-hover:grayscale-0 transition-all duration-1000 scale-105 group-hover:scale-100"
                                    />
                                    {/* Glass Reflection Layer */}
                                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none group-hover:opacity-0 transition-opacity" />
                                </div>

                                {/* "Hi" Speech Bubble near head */}
                                <motion.div
                                    animate={{
                                        y: [0, -10, 0],
                                        scale: [1, 1.05, 1]
                                    }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -top-6 -right-2 md:top-4 md:-right-12 bg-white px-8 py-4 rounded-[28px] rounded-bl-none shadow-2xl border border-sky-50 flex items-center justify-center z-20"
                                >
                                    <span className="text-[20px] font-black text-blue-600 font-poppins">Hi</span>
                                </motion.div>

                                {/* "Hey" Tag near waving hand area */}
                                <motion.div
                                    animate={{
                                        x: [0, 8, 0],
                                        scale: [1, 1.1, 1]
                                    }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                    className="absolute bottom-24 -left-8 md:bottom-28 md:-left-12 bg-gradient-to-r from-blue-600 to-sky-500 text-white px-6 py-2 rounded-full text-[13px] font-black uppercase tracking-[4px] shadow-2xl z-20"
                                >
                                    Hey
                                </motion.div>

                                {/* Animated background halo */}
                                <div className="absolute inset-[-60px] bg-sky-300/20 rounded-full blur-[100px] -z-10 group-hover:bg-blue-300/30 transition-colors duration-700 animate-pulse" />
                            </motion.div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="final-goodbye"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="relative z-20 max-w-[520px] w-full bg-white/95 backdrop-blur-2xl rounded-[48px] p-20 text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] border border-white"
                    >
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
                            className="text-8xl mb-12"
                        >
                            😊
                        </motion.div>
                        <h3 className="text-[36px] font-black text-slate-800 mb-6 font-poppins tracking-tight">No worries!</h3>
                        <p className="text-slate-600 font-medium text-xl mb-14 leading-relaxed">
                            You can always come back anytime!<br />
                            Have a wonderful day.
                        </p>
                        <motion.button
                            onClick={() => setShowGoodbye(false)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="px-12 py-5 bg-slate-900 text-white rounded-[24px] font-bold text-[13px] uppercase tracking-[4px] hover:bg-slate-800 transition-all shadow-2xl"
                        >
                            Return System
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FIXED BOTTOM ARROW (No Scroll Indicator) */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10">
                <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    whileHover={{ scale: 1.2 }}
                    className="w-14 h-14 bg-white/90 backdrop-blur-md rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.08)] border border-white flex items-center justify-center cursor-pointer group transition-all"
                >
                    <FaChevronDown className="text-sky-500 text-xl group-hover:text-blue-600 transition-colors" />
                </motion.div>
            </div>
        </div>
    );
};

export default Landing;
