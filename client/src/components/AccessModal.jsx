import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaUserShield, FaArrowRight, FaLock, FaTerminal, FaCodeBranch, FaCheckCircle, FaLongArrowAltUp } from 'react-icons/fa';

const AccessModal = ({ isOpen, onClose, levelId, sectionName }) => {
    const navigate = useNavigate();
    const [isGranting, setIsGranting] = useState(false);

    const handleHandshake = () => {
        setIsGranting(true);
        setTimeout(() => {
            navigate(`/puzzle/${levelId}`);
            setIsGranting(false); // Reset for next use
        }, 1200);
    };

    const handleStandby = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.section
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1 }}
                    className="w-full min-h-[85vh] py-32 px-6 mt-12 relative overflow-hidden flex flex-col items-center justify-center bg-[#fcfdfe]"
                >
                    {/* 1. Technical Background - Dots Grid */}
                    <div className="absolute inset-0 opacity-[0.4] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(#e2e8f0 1.5px, transparent 1.5px)', backgroundSize: '32px 32px' }} />

                    {/* 2. Enhanced Floating Blobs */}
                    <motion.div
                        animate={{
                            y: [0, -40, 0],
                            scale: [1, 1.1, 1],
                            opacity: [0.3, 0.5, 0.3]
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-1/2 left-1/2 -translate-x-[70%] -translate-y-1/2 w-[800px] h-[600px] bg-sky-100/40 rounded-full blur-[140px] pointer-events-none"
                    />

                    <div className="max-w-[1100px] w-full grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-16 items-center relative z-10">

                        {/* Left Side: System Narrative */}
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="hidden lg:flex flex-col items-start text-left"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="bg-slate-900 text-white px-6 py-2.5 rounded-[22px] mb-10 shadow-2xl flex items-center gap-4 border border-slate-700"
                            >
                                <motion.span
                                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="w-2 h-2 bg-sky-400 rounded-full shadow-[0_0_12px_#38bdf8]"
                                />
                                <span className="text-[11px] font-black tracking-[0.3em] uppercase">Security Perimeter Found</span>
                            </motion.div>

                            <h2 className="text-[48px] md:text-[56px] font-black text-slate-800 mb-8 leading-[1.05] tracking-tight font-poppins">
                                Ready to <span className="bg-gradient-to-r from-sky-600 to-blue-500 bg-clip-text text-transparent italic">Unlock</span><br />
                                the Project Vault?
                            </h2>

                            <p className="text-slate-500 text-[19px] font-medium leading-relaxed max-w-[500px] mb-12 opacity-90 font-poppins">
                                This sector is strictly encrypted. To access the <span className="text-sky-600 font-bold underline decoration-sky-100 underline-offset-8 decoration-4">{sectionName}</span>,
                                you must complete a standard identity verification protocol.
                            </p>

                            {/* System Meta Grid */}
                            <div className="grid grid-cols-2 gap-5 w-full max-w-[420px]">
                                {[
                                    { label: 'Latency', value: '1.2ms' },
                                    { label: 'Encryption', value: 'AES-256' },
                                    { label: 'Auth Status', value: 'Verification Required' },
                                    { label: 'Node', value: 'Edge-Delta-9' }
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.7 + (i * 0.1) }}
                                        className="bg-white/60 backdrop-blur-md border border-white/80 p-5 rounded-[24px] shadow-sm hover:shadow-md transition-shadow"
                                    >
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{item.label}</p>
                                        <p className="text-[15px] font-extrabold text-slate-700">{item.value}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Right Side: Auth Card */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="w-full bg-white/70 backdrop-blur-[32px] rounded-[64px] p-12 md:p-16 shadow-[0_50px_100px_-30px_rgba(15,23,42,0.12),0_0_1px_1px_rgba(255,255,255,0.9)] border border-white flex flex-col items-center text-center relative overflow-hidden group"
                        >
                            {/* Visual Accent Orbs */}
                            <div className="absolute -top-24 -left-24 w-64 h-64 bg-sky-50 rounded-full blur-[100px] opacity-40 group-hover:opacity-60 transition-opacity" />
                            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-50 rounded-full blur-[100px] opacity-30 group-hover:opacity-50 transition-opacity" />

                            {/* Icon Section */}
                            <div className="relative mb-12">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-[-25px] rounded-full border border-dashed border-sky-200/50 opacity-40"
                                />
                                <div className="w-24 h-24 bg-gradient-to-br from-white to-sky-50 rounded-[36px] flex items-center justify-center text-sky-500 shadow-[10px_10px_40px_-10px_rgba(14,165,233,0.15),inset_0_-2px_10px_rgba(255,255,255,0.8)] border border-white/80 relative z-10 transition-transform group-hover:scale-105 duration-700">
                                    <FaUserShield size={38} className="drop-shadow-sm" />
                                </div>
                            </div>

                            <h3 className="text-[32px] font-black text-slate-800 mb-6 font-poppins tracking-tight">
                                Authentication Required
                            </h3>

                            <div className="bg-sky-50 px-6 py-2 rounded-full border border-sky-100 flex items-center gap-3 mb-12">
                                <FaCodeBranch className="text-sky-500" size={13} />
                                <span className="text-[12px] font-black text-sky-600 uppercase tracking-[4px]">Level 0{levelId}</span>
                            </div>

                            <div className="flex flex-col gap-6 w-full">
                                <motion.button
                                    whileHover={!isGranting ? { scale: 1.05, y: -4, boxShadow: '0 25px 50px -12px rgba(14,165,233,0.3)' } : {}}
                                    whileTap={!isGranting ? { scale: 0.96 } : {}}
                                    onClick={handleHandshake}
                                    disabled={isGranting}
                                    className={`w-full h-20 ${isGranting ? 'bg-emerald-500' : 'bg-slate-900'} text-white rounded-[28px] font-black text-[13px] uppercase tracking-[4px] shadow-2xl transition-all flex items-center justify-center gap-4 group relative overflow-hidden`}
                                >
                                    {isGranting ? (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Redirecting...
                                        </motion.div>
                                    ) : (
                                        <>
                                            <FaLock size={12} className="opacity-60 group-hover:rotate-12 transition-transform" />
                                            Initialize Handshake
                                            <FaArrowRight size={14} className="opacity-60 group-hover:translate-x-2 transition-transform" />
                                        </>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-r from-sky-400 to-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </motion.button>

                                {!isGranting && (
                                    <motion.button
                                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255, 255, 255, 1)', borderColor: '#e2e8f0' }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleStandby}
                                        className="w-full h-18 bg-white/40 backdrop-blur-md text-slate-400 border border-slate-100 rounded-[28px] font-black text-[11px] uppercase tracking-[4px] transition-all flex items-center justify-center gap-3"
                                    >
                                        <FaLongArrowAltUp size={12} className="opacity-50 group-hover:-translate-y-1 transition-transform" />
                                        Standby for now
                                    </motion.button>
                                )}
                            </div>

                            {/* Decorative Bottom Bar */}
                            <div className="mt-16 pt-10 border-t border-slate-100/50 w-full flex items-center justify-center gap-12 opacity-[0.15] group-hover:opacity-40 transition-opacity duration-700">
                                <FaTerminal size={20} />
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                <FaCodeBranch size={20} />
                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                <FaUserShield size={20} />
                            </div>
                        </motion.div>
                    </div>

                    {/* Laser Scanning Line */}
                    <motion.div
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-sky-400/40 to-transparent pointer-events-none"
                    />
                </motion.section>
            )}
        </AnimatePresence>
    );
};

export default AccessModal;
