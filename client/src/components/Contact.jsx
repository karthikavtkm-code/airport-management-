import React from 'react';
import { motion } from 'framer-motion';
import { FaPaperPlane, FaGithub, FaLinkedin, FaEnvelope, FaGamepad, FaDev, FaDribbble, FaRobot } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

const Contact = () => {
    const navigate = useNavigate();
    const { unlockLevel } = useGame();

    const handleSubmit = (e) => {
        e.preventDefault();
        // Unlock the final page
        unlockLevel(8);
        // Navigate to thank you page
        navigate('/thank-you');
    };
    return (
        <section className="w-full h-full p-4 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Texture Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px)`,
                    backgroundSize: '24px 24px'
                }}>
            </div>

            <div className="text-center mb-6 relative z-10">
                <h2 className="text-[30px] md:text-[36px] font-extrabold text-slate-800 font-poppins mb-1 tracking-tight">
                    Let's <span className="gradient-text bg-gradient-to-r from-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent">Connect</span>
                </h2>
                <div className="w-10 h-1 bg-sky-500 mx-auto rounded-full"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="bg-white/70 backdrop-blur-[12px] rounded-[32px] overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.06)] border border-white/50 flex flex-col md:flex-row w-full max-w-[900px] relative z-10"
            >
                {/* Left Side: Game Summary (Compact) */}
                <div className="p-8 md:p-10 md:w-2/5 flex flex-col border-r border-slate-50 relative">
                    {/* Blue Accent Left Border (Visual Decor) */}
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-[3px] bg-sky-400/40 rounded-r-full" />

                    <div className="flex items-center gap-3 mb-4 relative z-10">
                        <div className="text-sky-500">
                            <FaGamepad size={22} />
                        </div>
                        <h3 className="text-[18px] font-extrabold text-slate-800 font-poppins tracking-tight">System Summary</h3>
                    </div>

                    <p className="text-slate-500 text-[13px] leading-relaxed mb-6 font-medium opacity-90 relative z-10">
                        I am always open to discussing new projects, creative ideas, or opportunities to be part of your vision. This is the final node of the system journey.
                    </p>

                    {/* Glowing Badge Style Email Box */}
                    <div className="bg-sky-50/50 px-4 py-3 rounded-2xl border border-sky-100 flex items-center gap-3 mb-8 w-fit shadow-[0_0_15px_rgba(14,165,233,0.1)] relative z-10">
                        <div className="w-8 h-8 bg-sky-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-200">
                            <FaEnvelope size={12} />
                        </div>
                        <span className="font-bold text-slate-700 text-[12px]">karthikavtkm@gmail.com</span>
                    </div>

                    <div className="mt-auto relative z-10">
                        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[4px] mb-4">Social Nodes</h4>
                        <div className="flex gap-3">
                            {[FaGithub, FaLinkedin, FaDribbble, FaDev].map((Icon, i) => (
                                <motion.a
                                    key={i}
                                    href="#"
                                    whileHover={{ y: -4, backgroundColor: '#f0f9ff', borderColor: '#bae6fd', color: '#0ea5e9', boxShadow: '0 5px 15px rgba(2, 132, 199, 0.1)' }}
                                    className="w-10 h-10 bg-white rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 transition-all shadow-sm"
                                >
                                    <Icon size={16} />
                                </motion.a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side: Uplink Form (Compact) */}
                <div className="p-8 md:p-10 md:w-3/5 bg-slate-50/20 flex flex-col justify-center relative">

                    {/* Small AI Assistant Image (Inside Form Area) */}
                    <div className="absolute top-4 right-8 opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity">
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <FaRobot size={100} />
                        </motion.div>
                    </div>

                    <div className="mb-6 overflow-hidden">
                        <span className="text-[9px] font-black tracking-[4px] text-slate-400 uppercase">SYSTEM FINAL NODE ACTIVE</span>
                    </div>

                    <form className="space-y-4 relative z-10" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative group">
                                <input type="text" placeholder="Player Name" className="w-full px-5 py-3 bg-white/80 border border-slate-100 rounded-2xl focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/5 focus:shadow-lg transition-all text-slate-800 font-bold placeholder:text-slate-300 text-xs shadow-sm" required />
                            </div>
                            <div className="relative group">
                                <input type="email" placeholder="Email Slot" className="w-full px-5 py-3 bg-white/80 border border-slate-100 rounded-2xl focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/5 focus:shadow-lg transition-all text-slate-800 font-bold placeholder:text-slate-300 text-xs shadow-sm" required />
                            </div>
                        </div>

                        <div className="relative group">
                            <textarea placeholder="Enter Mission Data..." rows="3" className="w-full px-5 py-4 bg-white/80 border border-slate-100 rounded-[24px] focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/5 focus:shadow-lg transition-all text-slate-800 font-bold placeholder:text-slate-300 resize-none text-xs shadow-sm" required></textarea>
                        </div>

                        <motion.button
                            type="submit"
                            whileHover={{ scale: 1.02, backgroundColor: '#0ea5e9', boxShadow: '0 10px 30px rgba(14, 165, 233, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-full font-black text-[11px] uppercase tracking-[4px] shadow-xl flex items-center justify-center gap-3 transition-all relative overflow-hidden"
                        >
                            <FaPaperPlane size={12} />
                            Complete Objective
                        </motion.button>
                    </form>
                </div>
            </motion.div>

            {/* Bottom Status Badge (Compact) */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.8 }}
                className="mt-6 bg-slate-900 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[3px] shadow-lg flex items-center gap-2 relative z-20 border border-white/10"
            >
                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                <span>System Encryption Verified • Data Sync Complete</span>
            </motion.div>
        </section>
    );
};

export default Contact;
