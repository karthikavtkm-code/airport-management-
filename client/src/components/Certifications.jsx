import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaFingerprint, FaLock, FaBrain, FaCheckCircle, FaExternalLinkAlt, FaAward } from 'react-icons/fa';
import AccessModal from './AccessModal';
import { useGame } from '../context/GameContext';

const CertCard = ({ title, issuer, date, image, pdfUrl, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.5 }}
        whileHover={{ y: -8, scale: 1.02 }}
        className="group relative bg-white/80 backdrop-blur-md border border-white/60 rounded-[28px] overflow-hidden shadow-[0_10px_40px_-10px_rgba(15,23,42,0.05)] hover:shadow-[0_25px_50px_-12px_rgba(14,165,233,0.15)] transition-all duration-500 flex flex-col h-full"
    >
        {/* Soft Glow Border on Hover */}
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-sky-100/50 rounded-[28px] transition-all duration-500 pointer-events-none z-20"></div>

        {/* Top Section: Image */}
        <div className="relative h-[180px] w-full overflow-hidden bg-slate-100/50">
            <div className="absolute inset-0 bg-slate-200 animate-pulse" /> {/* Placeholder while loading */}
            <motion.img
                src={image}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/40 to-transparent opacity-80" />

            {/* Verified Badge */}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 border border-white z-10">
                <FaCheckCircle className="text-sky-500" size={12} />
                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Verified</span>
            </div>
        </div>

        {/* Bottom Section: Details */}
        <div className="p-6 flex flex-col flex-grow relative z-10 bg-white/40 backdrop-blur-lg">
            <div className="flex items-start justify-between mb-2">
                <span className="bg-sky-50 text-sky-600 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border border-sky-100">
                    {date}
                </span>
                <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-sky-500 transition-colors"
                >
                    <FaExternalLinkAlt size={14} />
                </a>
            </div>

            <h3 className="text-[18px] font-bold text-slate-800 leading-tight mb-2 group-hover:text-blue-600 transition-colors font-poppins">
                {title}
            </h3>

            <div className="flex items-center gap-2 mb-6">
                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <FaAward size={10} />
                </div>
                <p className="text-[13px] font-semibold text-slate-500">{issuer}</p>
            </div>

            <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto w-full py-3 bg-white border border-slate-100 text-slate-600 rounded-xl text-[12px] font-bold uppercase tracking-wider hover:bg-sky-50 hover:text-sky-600 hover:border-sky-100 transition-all shadow-sm group-hover:shadow-md flex items-center justify-center gap-2"
            >
                <span>View Certificate</span>
            </a>
        </div>
    </motion.div>
);

const Certifications = () => {
    const { isLevelUnlocked } = useGame();
    const [showSkillsModal, setShowSkillsModal] = useState(false);

    // Using placeholder images from Unsplash to represent the described certificates visually since local assets aren't uploaded yet.
    // In a real scenario, these would be local imports like: import bootstrapCert from '../assets/bootstrap-cert.jpg';
    const certs = [
        {
            title: "Bootstrap Certification",
            issuer: "Bootstrap / Training Institute",
            date: "2023",
            image: "https://images.unsplash.com/photo-1496171367470-9ed9a91ea931?q=80&w=600&auto=format&fit=crop",
            pdfUrl: "/certificates/bootstrap.pdf",
            delay: 0.1
        },
        {
            title: "Full Stack Developer",
            issuer: "Training Institute / Company",
            date: "2023",
            image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=600&auto=format&fit=crop",
            pdfUrl: "/certificates/fullstack.pdf",
            delay: 0.2
        },
        {
            title: "NPTEL Certification",
            issuer: "NPTEL",
            date: "2024",
            image: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=600&auto=format&fit=crop",
            pdfUrl: "/certificates/nptel.pdf",
            delay: 0.3
        }
    ];

    return (
        <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
            <section className="w-full max-w-[1240px] relative flex flex-col items-center justify-center overflow-hidden h-full"> {/* Increased max-w for Grid */}
                <div className="absolute top-10 right-10 hidden lg:block pointer-events-none text-sky-400 opacity-[0.05]">
                    <FaBrain size={250} />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full bg-white/60 backdrop-blur-[12px] rounded-[32px] p-8 md:p-10 border border-white/50 relative z-10 flex flex-col max-h-full"
                >
                    <div className="text-center mb-10 relative z-10 flex-shrink-0">
                        <h2 className="text-[32px] md:text-[42px] font-extrabold text-slate-800 mb-2 font-poppins tracking-tight">
                            Verified <span className="gradient-text bg-gradient-to-r from-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent">Credentials</span>
                        </h2>
                        <p className="text-slate-500 text-[14px] font-medium max-w-[500px] mx-auto opacity-80">
                            Professional validations and technical milestones achieved.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 w-full overflow-y-auto pb-4 px-2 custom-scrollbar"> {/* Added scroll capability just in case, though aim is no-scroll */}
                        {certs.map((cert, i) => (
                            <CertCard key={i} {...cert} />
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Access Modal for Skill Matrix */}
            <AccessModal
                isOpen={showSkillsModal}
                onClose={() => setShowSkillsModal(false)}
                levelId={5}
                sectionName="Skill Matrix"
            />
        </div>
    );
};

export default Certifications;
