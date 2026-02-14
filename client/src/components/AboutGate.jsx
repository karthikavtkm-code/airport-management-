import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaUserShield, FaArrowRight } from 'react-icons/fa';

const AboutGate = () => {
    const navigate = useNavigate();

    return (
        <div className="flex items-center justify-center w-full min-h-[70vh] p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-[500px] w-full bg-white/70 backdrop-blur-[12px] rounded-[32px] p-10 md:p-12 text-center border border-white/50 shadow-[0_20px_50px_rgba(15,23,42,0.06)] relative overflow-hidden"
            >
                {/* Visual Accent */}
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-sky-50 rounded-full blur-3xl opacity-50"></div>

                <div className="flex flex-col items-center relative z-10">
                    <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-500 mb-8 border border-sky-100 shadow-sm">
                        <FaUserShield size={26} />
                    </div>

                    <h2 className="text-[28px] md:text-[32px] font-extrabold text-slate-800 mb-4 font-poppins leading-tight">
                        Identity Verification
                    </h2>

                    <p className="text-slate-500 text-[16px] mb-12 font-medium leading-relaxed max-w-[360px]">
                        "Do you want to access my professional bio and core attributes?"
                    </p>

                    <div className="flex flex-col gap-4 w-full">
                        <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#0ea5e9', boxShadow: '0 8px 25px rgba(14, 165, 233, 0.3)' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => navigate('/about-puzzle')}
                            className="w-full py-4 bg-[#0f172a] text-white rounded-[16px] font-bold text-base flex items-center justify-center gap-3 transition-all"
                        >
                            🔐 Yes, Unlock Bio <FaArrowRight size={14} />
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02, backgroundColor: '#f1f5f9' }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => navigate('/home')}
                            className="w-full py-4 bg-white text-slate-500 border border-slate-200 rounded-[16px] font-bold text-base transition-all"
                        >
                            Return to Hero
                        </motion.button>
                    </div>

                    <div className="mt-10 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-sky-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-sky-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AboutGate;
