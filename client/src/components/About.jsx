import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaChessKnight, FaLayerGroup, FaLightbulb } from 'react-icons/fa';
import AccessModal from './AccessModal';
import { useGame } from '../context/GameContext';

const FeatureCard = ({ title, desc, icon: Icon, delay, bgColor }) => (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.6, ease: "easeOut" }}
        whileHover={{ translateY: -6, boxShadow: '0 20px 40px rgba(14, 165, 233, 0.1)' }}
        className={`${bgColor} p-6 md:p-8 rounded-[24px] shadow-[0_12px_30px_rgba(15,23,42,0.03)] flex flex-col items-center text-center group transition-all duration-300 border border-white/80 h-full relative overflow-hidden`}
    >
        {/* Subtle puzzle watermark inside card */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none flex items-center justify-center text-[100px] select-none uppercase font-black -rotate-12 translate-x-12">
            Puzzle
        </div>

        <div className="w-[60px] h-[60px] bg-white rounded-full flex items-center justify-center text-sky-500 mb-6 border border-slate-100 shadow-sm group-hover:shadow-md transition-all duration-300 relative z-10">
            <Icon size={24} />
        </div>
        <h3 className="text-[18px] font-bold text-slate-800 mb-3 font-poppins relative z-10">{title}</h3>
        <p className="text-slate-500 text-[14px] leading-relaxed font-medium opacity-90 relative z-10">
            {desc}
        </p>
    </motion.div>
);

const About = () => {
    const { isLevelUnlocked } = useGame();
    const [showLearningModal, setShowLearningModal] = useState(false);

    // Removed scroll listener as per 'no scroll' requirement

    return (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
            <section className="w-full max-w-[1100px] relative flex flex-col items-center justify-center overflow-hidden">
                {/* Background Texture & Floating Shapes */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{
                        backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px)`,
                        backgroundSize: '24px 24px'
                    }}>
                </div>

                {/* Animated Geometric Shapes */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                    className="absolute top-20 left-10 w-40 h-40 border border-sky-400/20 rounded-full opacity-10 pointer-events-none"
                />
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-20 right-10 w-60 h-60 border border-sky-400/10 rounded-[30%] opacity-10 pointer-events-none"
                />

                {/* Main Glass Container */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full bg-white/70 backdrop-blur-[12px] rounded-[28px] p-6 md:p-8 lg:p-10 shadow-[0_18px_40px_rgba(15,23,42,0.05)] border border-white/50 relative z-10"
                >
                    {/* Compact Clearance Badge */}
                    <div className="absolute top-4 left-6 hidden md:block">
                        <div className="bg-slate-100/80 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2 border border-slate-200 shadow-sm">
                            <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
                            <span className="text-[10px] font-black tracking-widest text-slate-500 uppercase">Clearance 8/7 Active</span>
                        </div>
                    </div>

                    {/* AI Assistant Hologram (Top-Right) */}
                    <div className="absolute top-4 right-6 hidden lg:block pointer-events-none">
                        <motion.div
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                            className="w-[80px] h-[80px] opacity-20 filter grayscale contrast-125"
                        >
                            <img
                                src="https://cdn-icons-png.flaticon.com/512/2103/2103633.png"
                                alt="AI Core Illustration"
                                className="w-full h-full object-contain"
                            />
                        </motion.div>
                    </div>

                    {/* Header Section */}
                    <div className="text-center mb-8 relative z-10">
                        <motion.h2
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="text-[30px] md:text-[36px] font-extrabold text-[#0f172a] mb-1 font-poppins tracking-tight"
                        >
                            About <span className="gradient-text bg-gradient-to-r from-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent">Me</span>
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4, duration: 0.5 }}
                            className="text-slate-500 text-[14px] font-medium"
                        >
                            Building digital solutions with precision and creativity
                        </motion.p>
                        <div className="w-10 h-1 bg-sky-400 mx-auto rounded-full mt-3" />
                    </div>

                    {/* Feature Cards Grid (Compact & Same alignment) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 items-stretch justify-center relative z-10">
                        <FeatureCard
                            title="Strategic Thinker"
                            icon={FaChessKnight}
                            bgColor="bg-[#e0f2fe]/60"
                            desc="Approaching code like a puzzle, where every piece must fit perfectly into the larger architecture."
                            delay={0.6}
                        />
                        <FeatureCard
                            title="Full Stack Builder"
                            icon={FaLayerGroup}
                            bgColor="bg-slate-100/60"
                            desc="Constructing robust systems from the ground up, ensuring seamless integration across the stack."
                            delay={0.8}
                        />
                        <FeatureCard
                            title="Creative Solver"
                            icon={FaLightbulb}
                            bgColor="bg-slate-50/60"
                            desc="Finding elegant solutions to complex challenges, balancing security with user experience."
                            delay={1.0}
                        />
                    </div>

                    {/* Bottom Status Pill (Compact) */}
                    <div className="flex justify-center mt-8 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.2, duration: 0.5 }}
                            whileHover={{ scale: 1.05, boxShadow: '0 8px 20px rgba(15, 23, 42, 0.2)' }}
                            className="bg-slate-900 text-white px-6 py-2.5 rounded-full text-[13px] font-black tracking-widest uppercase flex items-center gap-3 cursor-default transition-all duration-300 border border-white/10"
                        >
                            <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]"></span>
                            <span>All Systems Operational. Portfolio Fully Accessible.</span>
                        </motion.div>
                    </div>
                </motion.div>
            </section>

            {/* Access Modal for Learning Path */}
            <AccessModal
                isOpen={showLearningModal}
                onClose={() => setShowLearningModal(false)}
                levelId={3}
                sectionName="Learning Trajectory"
            />
        </div>
    );
};

export default About;
