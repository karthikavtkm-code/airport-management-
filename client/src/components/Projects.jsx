import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaFolder, FaSync, FaCheckCircle, FaLock, FaBitbucket, FaChevronDown } from 'react-icons/fa';
import { useGame } from '../context/GameContext';
import AccessModal from './AccessModal';

const ProjectCard = ({ title, description, longDescription, tags, image, delay, githubUrl, bitbucketUrl, id, features, architecture }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const cardRef = useRef(null);

    // Close card when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (cardRef.current && !cardRef.current.contains(event.target)) {
                setIsExpanded(false);
            }
        };
        // Use click for better compatibility
        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    const handleCardClick = (e) => {
        // Prevent triggering if clicking links or interactive elements that handle their own clicks
        if (e.target.closest('a') || e.target.closest('button')) return;
        setIsExpanded(!isExpanded);
    };

    return (
        <motion.div
            ref={cardRef}
            layout
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ layout: { duration: 0.4, ease: "easeInOut" } }}
            onClick={handleCardClick}
            className={`bg-white rounded-[24px] overflow-hidden shadow-[0_10px_30px_-10px_rgba(15,23,42,0.06)] border border-slate-100 group relative cursor-pointer transition-all duration-300 ${isExpanded ? 'ring-2 ring-blue-100 shadow-xl z-20' : 'hover:-translate-y-1 hover:shadow-lg'}`}
        >
            {/* Top Image Section */}
            <motion.div layout className="relative h-[200px] overflow-hidden bg-slate-100">
                <div className="absolute inset-0 bg-slate-200 animate-pulse" />
                <motion.img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300"></div>

                {/* Solved Badge */}
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5 border border-white/50 z-10">
                    <FaCheckCircle className="text-emerald-500" size={10} />
                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Solved</span>
                </div>
            </motion.div>

            {/* Content Section */}
            <motion.div layout className="p-6 flex flex-col h-full">

                {/* Folder Icon & Title Group */}
                <motion.div layout="position" className="mb-3">
                    <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center text-sky-500 mb-3 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
                        <FaFolder size={18} />
                    </div>
                    <h3 className="text-[20px] font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors font-poppins">
                        {title}
                    </h3>
                </motion.div>

                {!isExpanded && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-slate-500 text-[13px] font-medium leading-relaxed mb-4 line-clamp-2"
                    >
                        {description}
                    </motion.p>
                )}

                {/* Tech Tags (Visible when collapsed) */}
                {!isExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-wrap gap-2 mb-6"
                    >
                        {tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold uppercase tracking-wide border border-slate-100">
                                {tag}
                            </span>
                        ))}
                    </motion.div>
                )}

                {/* Expanded Content */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <p className="text-slate-600 text-[13px] leading-relaxed mb-6 font-medium border-l-2 border-blue-100 pl-3">
                                {longDescription}
                            </p>

                            <div className="mb-6">
                                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <span className="w-1 h-1 bg-slate-400 rounded-full"></span> Key Features
                                </h4>
                                <ul className="grid grid-cols-1 gap-2">
                                    {features.map((feature, idx) => (
                                        <li key={idx} className="flex items-start gap-2 text-[12px] text-slate-600 font-medium bg-slate-50/50 p-2 rounded-lg border border-slate-50">
                                            <FaCheckCircle className="text-emerald-400 mt-0.5 flex-shrink-0" size={10} />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mb-6">
                                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Architecture</h4>
                                <div className="flex flex-wrap gap-2">
                                    {architecture.map((tech, idx) => (
                                        <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold border border-blue-100">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <a
                                    href={githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-[11px] font-bold uppercase tracking-wider hover:border-slate-300 hover:bg-slate-50 transition-all shadow-sm"
                                >
                                    <FaGithub size={14} /> GitHub
                                </a>
                                <a
                                    href={bitbucketUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center justify-center gap-2 py-2.5 bg-blue-500 text-white rounded-xl text-[11px] font-bold uppercase tracking-wider hover:bg-blue-600 shadow-lg shadow-blue-500/20 transition-all"
                                >
                                    <FaBitbucket size={14} /> Bitbucket
                                </a>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Footer (Session ID & Expand) */}
                <motion.div layout="position" className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                        SESSION_ID: 00{id}
                    </span>

                    <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        className="text-slate-300"
                    >
                        <FaChevronDown size={12} />
                    </motion.div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

const Projects = () => {
    const { isLevelUnlocked } = useGame();
    const [showContactModal, setShowContactModal] = useState(false);
    const [showToast, setShowToast] = useState(false);

    useEffect(() => {
        setTimeout(() => setShowToast(true), 1000);
    }, []);

    const projects = [
        {
            id: 1,
            title: "Airport Mgmt System",
            description: "Automated flight scheduling & passenger control for efficient operations.",
            longDescription: "A centralized airport operations system designed to manage flight schedules, passenger check-ins, baggage tracking, and real-time flight telemetry. It addresses critical challenges like real-time synchronization, secure passenger data handling, and optimized database queries.",
            tags: ["React.js", "Node.js", "MySQL"],
            architecture: ["React", "Node.js", "Express", "MySQL", "Socket.io"],
            features: ["Real-time flight tracking dashboard", "Passenger check-in & boarding system", "Baggage management module", "Crew assignment system", "Admin analytics panel"],
            image: "https://images.unsplash.com/photo-1570710891163-6d3b5c47248b?q=80&w=800&auto=format&fit=crop",
            githubUrl: "https://github.com/karthikavtkm-code/airport-management-",
            bitbucketUrl: "https://bitbucket.org/public_dev1/aams/src/main/",
            delay: 0.1
        },
        {
            id: 2,
            title: "Library Management System",
            description: "Digital library platform with automated book tracking and fine calculation system.",
            longDescription: "A secure digital library solution for managing book inventory, member registration, and automated fine calculations. The system ensures accurate fine automation and optimized search performance for large catalogs.",
            tags: ["React.js", "Node.js", "MySQL"],
            architecture: ["Spring Boot", "MySQL", "REST APIs", "Java"],
            features: ["Book issue & return tracking", "Automated late fee calculation", "Member management system", "Search & filter functionality", "Admin dashboard"],
            image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
            githubUrl: "https://github.com/karthikavtkm-code/Library-Management",
            bitbucketUrl: "https://bitbucket.org/public_dev1/lms/src/main/",
            delay: 0.2
        },
        {
            id: 3,
            title: "School Management System",
            description: "Comprehensive school administration platform with GPS bus tracking integration.",
            longDescription: "An integrated school management system handling student records, attendance, transport tracking, and academic performance. It solves key challenges in real-time GPS updates and secure role-based access for staff and parents.",
            tags: ["React.js", "Node.js", "MySQL"],
            architecture: ["React", "Flask", "MySQL", "Google Maps API"],
            features: ["Student & teacher management", "Attendance tracking", "GPS bus live tracking", "Fee management", "Academic report generation"],
            image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=800&auto=format&fit=crop",
            githubUrl: "https://github.com/karthikavtkm-code/school-bus-management-system",
            bitbucketUrl: "https://bitbucket.org/public_dev1/school-management-system/src/main/",
            delay: 0.3
        },
        {
            id: 4,
            title: "Attendance Marking System",
            description: "Smart attendance tracking system with automated reports and analytics.",
            longDescription: "A role-based attendance monitoring system for tracking daily presence, generating reports, and visualizing attendance trends. Key focuses include secure authentication and real-time report generation.",
            tags: ["React.js", "Node.js", "MySQL"],
            architecture: ["Flask", "MySQL", "Chart.js", "Python"],
            features: ["Role-based login (Admin/Staff)", "Automated attendance reports", "Data visualization dashboard", "Monthly performance tracking"],
            image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
            githubUrl: "https://github.com/karthikavtkm-code/newkar",
            bitbucketUrl: "https://bitbucket.org/public_dev1/attendance/src/main/",
            delay: 0.4
        },
        {
            id: 5,
            title: "Python Translator",
            description: "AI-powered syntax interpretation tool converting Python code into human-readable logic.",
            longDescription: "An intelligent language processing system that analyzes Python code and translates it into simplified logical explanations. It leverages NLP and Regex to handle accurate syntax detection and nested logic structures.",
            tags: ["Python", "NLP", "Regex", "AI"],
            architecture: ["Python", "NLP Processing", "Structured Generator"],
            features: ["Syntax parsing", "Code breakdown engine", "NLP-based explanation generator", "Regex pattern detection"],
            image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop",
            githubUrl: "#",
            bitbucketUrl: "#",
            delay: 0.5
        }
    ];

    return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-[#f8fafc] rounded-[32px] border border-white/50 shadow-sm">
            {/* Top Progress Bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 z-20">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                    className="h-full bg-blue-500"
                />
            </div>

            {/* Clearace Status Bar */}
            <div className="w-full px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between z-10 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full border border-blue-100 flex items-center gap-2">
                        <FaCheckCircle size={10} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Clearance Level 8/7</span>
                    </div>
                    <div className="hidden md:flex h-6 w-[1px] bg-slate-200"></div>
                    <span className="hidden md:block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Secure Database Access</span>
                </div>

                <div className="flex items-center gap-4">
                    <button className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-500 transition-all">
                        <FaSync size={10} />
                    </button>
                    <span className="text-[10px] font-bold text-slate-400">SYNCED</span>
                </div>
            </div>

            {/* Main Scrollable Grid */}
            <div className="flex-1 w-full overflow-y-auto p-4 md:p-8 custom-scrollbar">
                <div className="max-w-[1240px] mx-auto pb-20">
                    <div className="mb-10 text-center md:text-left">
                        <h2 className="text-[32px] font-black text-slate-800 font-poppins mb-2">Project <span className="text-blue-500">Database</span></h2>
                        <p className="text-slate-500 text-sm font-medium">Decrypted modules available for review. Click any card to access detailed specifications.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                        {projects.map((project) => (
                            <ProjectCard key={project.id} {...project} />
                        ))}
                    </div>
                </div>
            </div>

            {/* Floating Toast */}
            <AnimatePresence>
                {showToast && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.5 }}
                        className="fixed bottom-8 right-8 md:right-32 z-50 bg-slate-900/90 backdrop-blur-md text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700/50"
                    >
                        <span className="text-lg">🎉</span>
                        <div>
                            <p className="text-[12px] font-bold leading-tight">All Systems Operational</p>
                            <p className="text-[10px] text-slate-400 font-medium tracking-wide">Portfolio Fully Accessible</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Access Modal for Contact */}
            <AccessModal
                isOpen={showContactModal}
                onClose={() => setShowContactModal(false)}
                levelId={7}
                sectionName="System Handshake"
            />
        </div>
    );
};

export default Projects;
