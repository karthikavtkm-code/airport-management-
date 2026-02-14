import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCode, FaServer, FaDatabase, FaShieldAlt, FaReact, FaNodeJs, FaCheckCircle } from 'react-icons/fa';
import AccessModal from './AccessModal';
import { useGame } from '../context/GameContext';

const SkillCard = ({ title, skills, icon: Icon, delay }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.5 }}
        whileHover={{ y: -8, boxShadow: '0 20px 40px -5px rgba(14,165,233,0.1)' }}
        className="bg-white/60 backdrop-blur-md p-6 rounded-[24px] border border-white/60 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.02)] transition-all relative overflow-hidden group hover:border-sky-100"
    >
        {/* Subtle Glow Border on Hover */}
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-sky-200/30 rounded-[24px] transition-all duration-300 pointer-events-none"></div>

        <div className="w-14 h-14 bg-gradient-to-br from-sky-50 to-white rounded-2xl flex items-center justify-center text-sky-500 mb-6 shadow-sm border border-sky-100 group-hover:scale-110 transition-transform duration-300 relative z-10">
            <div className="absolute inset-0 bg-sky-200 blur-lg opacity-20 rounded-full"></div>
            <Icon size={24} className="relative z-10" />
        </div>

        <h3 className="text-[18px] font-bold text-slate-800 mb-5 font-poppins relative z-10 group-hover:text-blue-600 transition-colors">
            {title}
        </h3>

        <div className="flex flex-wrap gap-2.5 relative z-10">
            {skills.map((skill, i) => (
                <motion.span
                    key={i}
                    whileHover={{ scale: 1.05, backgroundColor: "#fff" }}
                    className="text-[11px] font-bold text-slate-500 bg-slate-50/50 px-3.5 py-1.5 rounded-full border border-slate-100/80 hover:border-sky-200 hover:text-sky-600 transition-all cursor-default shadow-sm"
                >
                    {skill}
                </motion.span>
            ))}
        </div>
    </motion.div>
);

const Skills = () => {
    const { isLevelUnlocked } = useGame();
    const [showProjectsModal, setShowProjectsModal] = useState(false);

    // Using placeholder images for the AI assistant concept
    // In a real scenario, this would be a local asset or a generated image from a tool
    const aiAssistantImage = "https://cdn-icons-png.flaticon.com/512/4712/4712109.png";

    const skillGroups = [
        {
            title: "Frontend Core",
            icon: FaCode,
            skills: ["React", "Tailwind", "Motion", "TypeScript"],
            delay: 0.1
        },
        {
            title: "Backend Nodes",
            icon: FaServer,
            skills: ["Node.js", "Python", "Flask", "Go"],
            delay: 0.2
        },
        {
            title: "Data Vaults",
            icon: FaDatabase,
            skills: ["MySQL", "PostgreSQL", "Redis", "MongoDB"],
            delay: 0.3
        },
        {
            title: "System Armor",
            icon: FaShieldAlt,
            skills: ["Auth0", "JWT", "OAuth 2.0", "SSL"],
            delay: 0.4
        }
    ];

    return (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden relative">
            {/* Top Navigation Visual (Static for Design) */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 hidden md:flex items-center gap-1 bg-white/40 backdrop-blur-md p-1.5 rounded-full border border-white/50 shadow-sm">
                {['Overview', 'Skills', 'Experience'].map((item) => (
                    <div
                        key={item}
                        className={`px-5 py-2 rounded-full text-[12px] font-bold tracking-wide transition-all ${item === 'Skills' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {item}
                    </div>
                ))}
            </div>

            <section className="w-full max-w-[1200px] relative flex flex-col items-center justify-center overflow-hidden h-full pt-16 md:pt-0">

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full bg-white/60 backdrop-blur-[20px] rounded-[32px] md:rounded-[48px] p-8 md:p-12 shadow-[0_30px_60px_-15px_rgba(15,23,42,0.08),0_0_1px_1px_rgba(255,255,255,0.6)] border border-white/60 relative z-10 flex flex-col max-h-full"
                >
                    {/* Header Section with AI Assistant */}
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 mb-12 items-center relative z-10 flex-shrink-0">
                        <div className="text-left">
                            <h2 className="text-[36px] md:text-[48px] font-extrabold text-slate-800 mb-3 font-poppins tracking-tight leading-tight">
                                Skill <span className="bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent relative">
                                    Matrix
                                    <svg className="absolute w-full h-2 -bottom-1 left-0 text-sky-300 opacity-60" viewBox="0 0 100 10" preserveAspectRatio="none">
                                        <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" />
                                    </svg>
                                </span>
                            </h2>
                            <p className="text-slate-500 text-[16px] font-medium max-w-[500px] leading-relaxed">
                                Highly optimized toolset for building scalable and secure digital ecosystems.
                            </p>
                        </div>

                        {/* AI Assistant Image */}
                        <div className="hidden md:flex relative items-center justify-center w-[200px]">
                            {/* Floating Tech Icons */}
                            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute -top-4 -right-4 text-sky-500 bg-white p-2 rounded-xl shadow-md z-10">
                                <FaReact size={24} />
                            </motion.div>
                            <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute bottom-4 -left-6 text-green-500 bg-white p-2 rounded-xl shadow-md z-10">
                                <FaNodeJs size={24} />
                            </motion.div>
                            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} className="absolute top-10 -left-10 text-indigo-500 bg-white p-2 rounded-xl shadow-md z-10">
                                <FaDatabase size={20} />
                            </motion.div>

                            {/* Speech Bubble */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8, x: -20 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                transition={{ delay: 1, duration: 0.5 }}
                                className="absolute -top-8 right-16 bg-white px-3 py-1.5 rounded-t-xl rounded-bl-xl shadow-sm border border-slate-100 z-20"
                            >
                                <span className="text-[10px] font-bold text-slate-600 flex items-center gap-1">
                                    Skills Loaded <FaCheckCircle className="text-green-500" size={10} />
                                </span>
                            </motion.div>

                            {/* Main Character */}
                            <motion.div
                                animate={{ y: [0, -15, 0] }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                className="relative z-0"
                            >
                                <img
                                    src={aiAssistantImage}
                                    alt="AI Assistant"
                                    className="w-[180px] drop-shadow-2xl"
                                />
                                {/* Bottom Shadow */}
                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-24 h-4 bg-slate-900/10 blur-xl rounded-full"></div>
                            </motion.div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                        {skillGroups.map((group, i) => (
                            <SkillCard key={i} {...group} />
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Access Modal for Deployed Solutions */}
            <AccessModal
                isOpen={showProjectsModal}
                onClose={() => setShowProjectsModal(false)}
                levelId={6}
                sectionName="Deployed Solutions"
            />
        </div>
    );
};

export default Skills;
