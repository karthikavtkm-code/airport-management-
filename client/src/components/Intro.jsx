import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaArrowRight, FaFingerprint, FaShieldAlt } from 'react-icons/fa';

/**
 * INTRO COMPONENT (Identity Briefing)
 * Redesigned to be a modern, two-column briefing page.
 * Specifications:
 * - AI Assistant (Left)
 * - Identity Briefing Card (Right)
 * - 90vh centered container (1100px)
 * - Light theme / Apple-inspired minimal UI
 */
const Intro = () => {
    const navigate = useNavigate();

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.3 }
        }
    };

    const leftSectionVariants = {
        hidden: { opacity: 0, x: -60 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 1, ease: [0.16, 1, 0.3, 1] }
        }
    };

    const rightSectionVariants = {
        hidden: { opacity: 0, x: 60 },
        visible: {
            opacity: 1,
            x: 0,
            transition: { duration: 1, ease: [0.16, 1, 0.3, 1] }
        }
    };

    const floatingParticles = Array.from({ length: 8 });

    return (
        <div className="h-full w-full flex items-center justify-center p-4 bg-gradient-to-br from-[#f8fbff] to-[#f0f9ff] relative overflow-hidden">
            {/* Floating Particles Background */}
            {floatingParticles.map((_, i) => (
                <motion.div
                    key={i}
                    animate={{
                        y: [0, -100, 0],
                        x: [0, Math.random() * 40 - 20, 0],
                        opacity: [0.1, 0.3, 0.1]
                    }}
                    transition={{
                        duration: 10 + Math.random() * 10,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute rounded-full bg-sky-200 blur-xl pointer-events-none z-0"
                    style={{
                        width: Math.random() * 150 + 50 + 'px',
                        height: Math.random() * 150 + 50 + 'px',
                        left: Math.random() * 100 + '%',
                        top: Math.random() * 100 + '%'
                    }}
                />
            ))}

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 max-w-[1100px] w-full flex flex-col md:flex-row items-center justify-between gap-8 lg:gap-12"
            >
                {/* LEFT SECTION (AI Assistant) */}
                <motion.div
                    variants={leftSectionVariants}
                    className="w-full md:w-1/2 flex items-center justify-center relative"
                >
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-sky-400/10 rounded-full blur-[100px] -z-10" />

                    <div className="relative group">
                        {/* 3D Robot Illustration Container */}
                        <motion.div
                            animate={{ y: [0, -15, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                            className="w-56 h-56 md:w-72 md:h-72 bg-white/40 backdrop-blur-xl rounded-[48px] overflow-hidden shadow-[0_40px_100px_-20px_rgba(186,230,253,0.5)] border border-white flex items-center justify-center relative"
                        >
                            <img
                                src="https://images.unsplash.com/photo-1546776230-bb86256870ce?q=80&w=600&auto=format&fit=crop"
                                alt="Identity Check AI"
                                className="w-full h-full object-cover grayscale-[0.1] group-hover:grayscale-0 transition-all duration-700 scale-110 group-hover:scale-100"
                            />

                            {/* Inner Shine */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 pointer-events-none" />
                        </motion.div>

                        {/* Speech Bubble: "Identity Check Ready" */}
                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                                scale: [1, 1.05, 1]
                            }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-5 py-2.5 rounded-[24px] rounded-bl-none shadow-xl border border-sky-50 flex items-center justify-center z-20 whitespace-nowrap min-w-[180px]"
                        >
                            <span className="text-[14px] font-black text-blue-600 font-poppins">Identity Check Ready</span>
                        </motion.div>

                        {/* Animated Tag: "AI ONLINE" */}
                        <motion.div
                            animate={{ rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute bottom-10 -right-6 bg-emerald-500 text-white px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[2px] shadow-lg z-20 flex items-center gap-2"
                        >
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                            AI ONLINE
                        </motion.div>
                    </div>
                </motion.div>

                {/* RIGHT SECTION (Briefing Card) */}
                <motion.div
                    variants={rightSectionVariants}
                    className="w-full md:w-1/2 flex items-center justify-center md:justify-end"
                >
                    <div className="w-full max-w-[460px] bg-white rounded-[40px] p-8 md:p-10 shadow-[0_30px_80px_rgba(2,132,199,0.08)] border border-white relative overflow-hidden">
                        {/* Card Gloss Decor */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-full blur-3xl opacity-50" />

                        <div className="flex flex-col items-center text-center relative z-10">
                            {/* Fingerprint Icon Container */}
                            <motion.div
                                whileHover={{ rotate: 360, scale: 1.1 }}
                                transition={{ duration: 1 }}
                                className="w-14 h-14 bg-sky-50 text-sky-500 rounded-[20px] flex items-center justify-center mb-6 shadow-inner border border-sky-50"
                            >
                                <FaFingerprint size={24} />
                            </motion.div>

                            <div className="flex flex-col items-center mb-6">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[4px] mb-2 opacity-60">
                                    • SECURE ACCESS PROTOCOL
                                </span>
                                <h1 className="text-[32px] lg:text-[40px] font-black text-slate-800 leading-tight font-poppins">
                                    Identity <span className="text-sky-500 italic">Authorization</span>
                                </h1>
                            </div>

                            <p className="text-slate-500 text-[15px] font-semibold leading-relaxed font-inter mb-8 text-left bg-slate-50/50 p-6 rounded-[28px] border border-slate-100/50">
                                Access to this secure environment requires identity authentication. You will complete <span className="text-sky-600 font-extrabold px-1">7 encrypted verification stages</span> to unlock full administrative privileges.
                            </p>

                            <motion.button
                                whileHover={{
                                    scale: 1.05,
                                    y: -4,
                                    shadow: '0 20px 40px rgba(37, 99, 235, 0.25)',
                                    backgroundColor: '#1d4ed8'
                                }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => navigate('/puzzle/1')}
                                className="w-full py-5 bg-gradient-to-r from-slate-900 to-blue-800 text-white rounded-[22px] font-black text-[13px] uppercase tracking-[5px] shadow-2xl transition-all flex items-center justify-center gap-4 group/btn"
                            >
                                BEGIN AUTHENTICATION
                                <FaArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {/* Side Branding Visual */}
            <div className="absolute bottom-10 left-10 hidden lg:block opacity-[0.05] font-black text-slate-900 text-[11px] uppercase tracking-[15px] [writing-mode:vertical-lr]">
                SYSTEM_IDENT_BOOT_v4.2
            </div>
        </div>
    );
};

export default Intro;
