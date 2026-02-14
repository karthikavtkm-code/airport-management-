import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaGraduationCap, FaSyncAlt, FaBrain } from 'react-icons/fa';
import AccessModal from './AccessModal';
import { useGame } from '../context/GameContext';

const Education = () => {
    const { isLevelUnlocked } = useGame();
    const [showCertModal, setShowCertModal] = useState(false);

    // Removed scroll listener as per 'no scroll' requirement

    return (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
            <section className="w-full max-w-[1100px] relative flex flex-col items-center justify-center overflow-hidden">
                {/* Background Dot Pattern */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{
                        backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px)`,
                        backgroundSize: '24px 24px'
                    }}>
                </div>

                {/* Main Glass Container */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full bg-white/70 backdrop-blur-[12px] rounded-[32px] p-6 md:p-8 lg:p-10 shadow-[0_18px_40px_rgba(15,23,42,0.06)] border border-white/50 relative z-10"
                >
                    {/* Compact Clearance Badge */}
                    <div className="absolute top-4 left-6 hidden md:block">
                        <div className="bg-slate-100/80 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2 border border-slate-200 shadow-sm">
                            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
                            <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">Clearance 8/7 Active</span>
                        </div>
                    </div>

                    {/* AI Brain Illustration (Top Center, Near Header) */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 hidden lg:block pointer-events-none">
                        <motion.div
                            animate={{ opacity: [0.05, 0.1, 0.05], scale: [1, 1.05, 1] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="text-sky-400/20"
                        >
                            <FaBrain size={140} />
                        </motion.div>
                    </div>

                    {/* Header Section */}
                    <div className="text-center mb-10 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-center"
                        >
                            <div className="flex items-center gap-3 text-slate-800 mb-1 font-poppins">
                                <FaGraduationCap size={30} className="text-sky-500" />
                                <h2 className="text-[30px] lg:text-[34px] font-extrabold tracking-tight">Education Path</h2>
                            </div>
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '40px' }}
                                transition={{ delay: 0.6, duration: 0.5 }}
                                className="h-[2px] bg-sky-500 rounded-full"
                            />
                        </motion.div>
                    </div>

                    {/* Timeline Grid (Same Alignment) */}
                    <div className="grid grid-cols-[0.2fr_0.8fr] gap-0 items-start w-full relative z-10 max-w-[800px] mx-auto">

                        {/* Left Column: Refined Timeline */}
                        <div className="relative flex flex-col items-center h-full pt-8 pr-10 md:pr-14">
                            <motion.div
                                initial={{ height: 0 }}
                                whileInView={{ height: '100%' }}
                                viewport={{ once: true }}
                                transition={{ duration: 1.2, ease: "easeInOut" }}
                                className="absolute left-1/2 top-0 w-[2px] bg-slate-200 origin-top"
                            />

                            {/* Glowing Pulsing Node */}
                            <div className="relative z-20">
                                <motion.div
                                    animate={{ boxShadow: ['0 0 0px rgba(14, 165, 233, 0)', '0 0 10px rgba(14, 165, 233, 0.6)', '0 0 0px rgba(14, 165, 233, 0)'] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-[16px] h-[16px] bg-white border-[3px] border-sky-500 rounded-full shadow-sm"
                                />
                            </div>
                        </div>

                        {/* Right Column: Compact Card */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="relative"
                        >
                            <div className="bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-[28px] shadow-[0_15px_40px_rgba(15,23,42,0.05)] border border-slate-50 transition-all duration-500 group hover:shadow-[0_25px_60px_rgba(15,23,42,0.08)] hover:-translate-y-1">

                                {/* Card Content */}
                                <div className="text-[10px] font-bold text-sky-500 mb-3 tracking-[2px] uppercase flex items-center gap-2">
                                    <span className="w-3 h-[2px] bg-sky-200"></span>
                                    NODE_01 : 2022 – PRESENT
                                </div>

                                <h3 className="text-[24px] lg:text-[28px] font-extrabold text-slate-800 mb-1 font-poppins tracking-tight">
                                    B.Tech IT
                                </h3>

                                <p className="text-slate-500 text-[14px] font-medium mb-8 leading-relaxed font-inter opacity-90">
                                    Rajiv Gandhi College of Engineering and Technology
                                </p>

                                <div className="flex flex-wrap gap-5 items-center">
                                    <motion.button
                                        whileHover={{ y: -4, scale: 1.02, boxShadow: '0 8px 25px rgba(2, 132, 199, 0.25)' }}
                                        className="px-4 py-2 bg-gradient-to-r from-sky-500 to-sky-600 text-white text-[12px] font-bold rounded-full shadow-lg shadow-sky-100 transition-all border border-sky-400/20"
                                    >
                                        CURRENT YEAR: 3RD
                                    </motion.button>

                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
                                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
                                        <span className="text-[12px] font-bold text-slate-500 uppercase tracking-wide">
                                            ACTIVE_LEARNER
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Connector Decoration */}
                            <div className="absolute -bottom-10 left-0 translate-x-1/2 w-full flex justify-start pl-8 md:pl-12 opacity-40">
                                <div className="w-[30px] h-[30px] bg-slate-100 rounded-full shadow-inner border border-slate-200 flex items-center justify-center">
                                    <div className="w-[8px] h-[8px] bg-slate-300 rounded-full"></div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            </section>

            {/* Access Modal for Certifications */}
            <AccessModal
                isOpen={showCertModal}
                onClose={() => setShowCertModal(false)}
                levelId={4}
                sectionName="Certification Vault"
            />
        </div>
    );
};

export default Education;
