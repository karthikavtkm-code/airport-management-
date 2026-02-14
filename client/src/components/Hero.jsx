import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaArrowRight, FaFileDownload, FaGithub, FaLinkedin, FaEnvelope, FaBitbucket, FaDev } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import AccessModal from './AccessModal';
import { useGame } from '../context/GameContext';

const Hero = () => {
    const navigate = useNavigate();
    const { isLevelUnlocked } = useGame();
    const [showAboutModal, setShowAboutModal] = useState(false);

    // Removed scroll listener as per 'no scroll' requirement

    return (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
            <section className="w-full max-w-[1100px] relative p-6 lg:p-10 bg-white/70 backdrop-blur-[12px] rounded-[32px] border border-white/50 shadow-[0_20px_45px_rgba(15,23,42,0.06)] overflow-hidden flex flex-col items-center">
                {/* Grid & Dot Texture Overlay */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{
                        backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px), linear-gradient(rgba(14, 165, 233, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(14, 165, 233, 0.05) 1px, transparent 1px)`,
                        backgroundSize: '24px 24px, 48px 48px, 48px 48px'
                    }}>
                </div>

                <div className="w-full relative z-10 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 items-center">

                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="flex flex-col items-start"
                    >
                        {/* Status Badge */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="inline-flex items-center gap-2 px-3 py-1 bg-sky-100/50 text-sky-700 rounded-full mb-5 shadow-sm border border-sky-100"
                        >
                            <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></span>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">SYSTEM READY • CLEARANCE INITIATED</span>
                        </motion.div>

                        <h3 className="text-[22px] font-semibold text-slate-700 mb-0.5 font-poppins">
                            Hi, I'm
                        </h3>
                        <div className="relative mb-4">
                            <h1 className="text-[48px] lg:text-[54px] font-extrabold bg-gradient-to-r from-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent tracking-tight font-poppins leading-[1.1]">
                                Karthika V
                            </h1>
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '50px' }}
                                transition={{ delay: 1, duration: 0.8 }}
                                className="absolute -bottom-1 left-0 h-1 bg-sky-400 rounded-full"
                            />
                        </div>

                        <h2 className="text-[16px] font-bold text-slate-800 mb-2 font-poppins">
                            Full Stack Developer & Security Enthusiast
                        </h2>

                        <p className="text-slate-500 text-[13px] mb-6 max-w-[440px] leading-relaxed font-medium">
                            Building secure, scalable, and user-centric web applications.
                            Focused on creating seamless digital experiences with modern technologies.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-wrap gap-4 mb-8">
                            <motion.button
                                whileHover={{ scale: 1.03, boxShadow: '0 8px 25px rgba(2, 132, 199, 0.25)' }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => navigate('/projects')}
                                className="px-6 py-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-[16px] font-bold text-[14px] flex items-center gap-2.5 transition-all"
                            >
                                View Projects <FaArrowRight size={12} />
                            </motion.button>

                            <motion.a
                                href="/resume.pdf"
                                download="Karthika_V_Resume.pdf"
                                whileHover={{ scale: 1.03, backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }}
                                whileTap={{ scale: 0.97 }}
                                className="px-5 py-3 bg-white text-sky-600 border border-slate-200 rounded-[16px] font-bold text-[14px] flex items-center gap-2.5 transition-all shadow-sm cursor-pointer"
                            >
                                <FaFileDownload size={12} /> Resume
                            </motion.a>
                        </div>

                        {/* Socials */}
                        <div className="flex gap-5">
                            {[
                                { icon: FaGithub, href: 'https://github.com/karthikavtkm-code/' },
                                { icon: FaLinkedin, href: 'https://www.linkedin.com/in/karthikavtkm2005/' },
                                { icon: FaBitbucket, href: 'https://bitbucket.org/public_dev1/workspace/overview/' },
                                { icon: FaDev, href: 'https://dev.to/karthikav_tkm_4e6cf04b18' }
                            ].map((item, i) => (
                                <motion.a
                                    key={i}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ y: -4, color: '#0ea5e9', rotate: 5 }}
                                    className="text-slate-400 transition-colors p-1"
                                >
                                    <item.icon size={20} />
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Content: Image Design */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="relative flex justify-center lg:justify-end py-4"
                    >
                        {/* Compact Image Container */}
                        <div className="relative w-full max-w-[400px] bg-sky-50/50 p-3 rounded-[32px] shadow-inner border border-white/50 group">
                            <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden shadow-sm border border-white">
                                <img
                                    src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=800&auto=format&fit=crop"
                                    alt="Professional Workspace"
                                    className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-500"
                                />


                            </div>

                            {/* AI Hologram Decoration (Right Side) */}
                            <motion.div
                                animate={{
                                    y: [0, -10, 0],
                                    rotate: [0, 2, 0]
                                }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-8 -top-8 w-[160px] h-[160px] opacity-90 pointer-events-none drop-shadow-2xl z-20"
                            >
                                <img
                                    src="https://cdn-icons-png.flaticon.com/512/8644/8644485.png"
                                    alt="AI Assistant Hologram"
                                    className="w-full h-full object-contain mix-blend-multiply"
                                />
                            </motion.div>

                            {/* Decorative Puzzle Bit */}
                            <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-white rounded-2xl shadow-lg border border-sky-50 flex items-center justify-center z-10 transition-transform group-hover:rotate-12">
                                <span className="text-xl">🧩</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Bottom Auth Gateway */}
            <AccessModal
                isOpen={showAboutModal}
                onClose={() => setShowAboutModal(false)}
                levelId={2}
                sectionName="About Section"
            />
        </div>
    );
};

export default Hero;
