import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import JigsawPuzzle from './JigsawPuzzle';
import { FaUnlock, FaLock, FaShieldAlt, FaChevronRight, FaDatabase, FaEye } from 'react-icons/fa';

const PuzzleWrapper = ({ children, level }) => {
    const { currentStage, solvePuzzle } = useGame();
    // Local state for "Ask First" flow
    const [acceptedChallenge, setAcceptedChallenge] = React.useState(false);

    // AI-Themed Level Configuration with Reliable Image Sources
    const levelConfig = {
        0: {
            name: "System Entry",
            image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Decrypt the entry sequence to access the portfolio."
        },
        1: {
            name: "Developer ID",
            image: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Reconstruct the developer identity."
        },
        2: {
            name: "Technical Stack",
            image: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Assemble the core programming skills."
        },
        3: {
            name: "Project Dashboard",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Reconstruct the project analytics interface."
        },
        4: {
            name: "Academic Database",
            image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Unlock the education history records."
        },
        5: {
            name: "Certification Vault",
            image: "https://images.unsplash.com/photo-1589330694653-4a8b243e3d2c?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Verify the professional credentials."
        },
        6: {
            name: "Secure Comms",
            image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
            gridSize: 3,
            description: "Establish a secure connection channel."
        }
    };

    const config = levelConfig[level];

    // CASE 1: Future Level (Locked & Hidden)
    if (currentStage < level) {
        return null; // Invisible until currentStage reaches this level (actually, layout renders sequentially, so this works)
    }

    // CASE 2: Completed Level (Unlocked) show content
    if (currentStage > level) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative"
            >
                {children}
            </motion.div>
        );
    }

    // CASE 3: Active Level (Locked)

    // Step A: PREMIUM GATE SCREEN (Restricted Access)
    if (!acceptedChallenge) {
        return (
            <section className="min-h-[50vh] flex flex-col items-center justify-center py-20 px-4 relative overflow-hidden">

                {/* Background: Light Dotted Grid */}
                <div className="absolute inset-0 z-0 opacity-[0.4] pointer-events-none"
                    style={{
                        backgroundImage: `radial-gradient(#cbd5e1 1.5px, transparent 1.5px)`,
                        backgroundSize: '24px 24px'
                    }}>
                </div>

                {/* Background Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-100/40 rounded-full blur-3xl pointer-events-none"></div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="relative z-10 w-full max-w-lg bg-white/70 backdrop-blur-xl p-10 rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-white/60 flex flex-col items-center text-center group"
                >
                    {/* Glowing Lock Badge */}
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
                        <div className="relative w-24 h-24 bg-gradient-to-br from-white to-cyan-50 rounded-full flex items-center justify-center shadow-lg border border-cyan-100">
                            <FaLock className="text-4xl text-cyan-500 drop-shadow-sm" />
                        </div>

                        {/* Status Dot */}
                        <div className="absolute bottom-1 right-1 w-6 h-6 bg-amber-400 border-4 border-white rounded-full shadow-sm" title="Action Required"></div>
                    </div>

                    {/* Typography */}
                    <h3 className="text-3xl font-bold text-slate-800 mb-2 font-poppins tracking-tight">
                        Restricted Access
                    </h3>

                    <p className="text-cyan-600 font-semibold uppercase tracking-widest text-xs mb-4">
                        Security Verification Required
                    </p>

                    <p className="text-slate-500 mb-8 font-inter text-lg leading-relaxed max-w-sm">
                        Complete a quick challenge to continue. <br />
                        <span className="text-sm opacity-80">(Identify: {config.name})</span>
                    </p>

                    {/* Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 w-full">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setAcceptedChallenge(true)}
                            className="flex-1 py-4 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-cyan-200/50 hover:shadow-cyan-300/50 transition-all flex items-center justify-center gap-3 overflow-hidden relative"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Verify & Continue <FaChevronRight size={14} />
                            </span>
                            {/* Hover Shine Effect */}
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        </motion.button>

                        <button
                            className="flex-1 py-4 px-6 bg-transparent border-2 border-slate-200 text-slate-400 rounded-2xl font-bold hover:border-slate-300 hover:text-slate-500 transition-colors"
                            onClick={() => { }}
                        >
                            Stay Here
                        </button>
                    </div>

                    {/* Subtle Hint */}
                    <div className="mt-6 flex items-center gap-2 text-xs text-slate-400 font-medium">
                        <FaShieldAlt className="text-slate-300" />
                        <span>Hint: All actions are monitored.</span>
                    </div>

                </motion.div>
            </section>
        );
    }

    // Step B: The Puzzle Game (If accepted)
    return (
        <section className="min-h-[80vh] flex flex-col items-center justify-center py-12 px-6 bg-slate-50 relative overflow-hidden">
            {/* Background Abstract Tech Pattern */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                layout
                className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl shadow-cyan-100/50 overflow-hidden border border-slate-100 z-10 grid grid-cols-1 lg:grid-cols-5" // Changed to Grid 5 cols (3 for puzzle, 2 for image)
            >
                {/* LEFT COLUMN: Puzzle Game Area (3/5) */}
                <div className="lg:col-span-3 flex flex-col relative z-10 bg-white">
                    {/* Puzzle Header */}
                    <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white flex items-center justify-between border-b border-white/10">
                        <div>
                            <h2 className="text-xl font-bold font-poppins flex items-center gap-2">
                                <FaShieldAlt className="text-cyan-400" /> Security Verification
                            </h2>
                            <p className="text-slate-400 text-xs font-inter mt-1">
                                Decryption Protocol: <span className="text-white font-mono">{config.name}</span>
                            </p>
                        </div>
                        <div className="text-xs font-mono bg-white/10 px-3 py-1 rounded-full border border-white/20">
                            SEC_LEVEL_{level}
                        </div>
                    </div>

                    {/* Game Board */}
                    <div className="p-8 bg-slate-50/50 flex-grow flex items-center justify-center">
                        <JigsawPuzzle
                            puzzleImage={config.image}
                            gridSize={config.gridSize}
                            levelName={config.name}
                            levelNumber={level}
                            onComplete={solvePuzzle}
                        />
                    </div>

                    {/* Footer Status */}
                    <div className="px-6 py-3 bg-white border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 font-mono uppercase tracking-wider">
                        <span>Status: Encrypted</span>
                        <span className="flex items-center gap-2 text-cyan-600 font-bold">
                            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
                            Awaiting Input
                        </span>
                    </div>
                </div>

                {/* RIGHT COLUMN: Target Image / Data Preview (2/5) */}
                <div className="lg:col-span-2 relative bg-slate-900 border-l border-slate-200 overflow-hidden hidden lg:block">
                    {/* The FULL IMAGE (Right Side) */}
                    <div className="absolute inset-0">
                        <img
                            src={config.image}
                            alt="Target Reference"
                            className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
                        />
                        {/* Overlay Tech Grid */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                    </div>

                    {/* Content Overlay */}
                    <div className="absolute top-6 right-6 z-20">
                        <div className="bg-black/50 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-2">
                            <FaEye /> Target Data
                        </div>
                    </div>

                    <div className="absolute bottom-10 left-10 right-10 z-20">
                        <div className="text-cyan-400 text-xs font-mono mb-2 flex items-center gap-2">
                            <FaDatabase /> DATA_BLOCK_PREVIEW
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
                            {config.name}
                        </h3>
                        <p className="text-slate-400 text-sm leading-relaxed border-l-2 border-cyan-500 pl-3">
                            {config.description}
                        </p>
                    </div>

                    {/* Animated Scanner Bar */}
                    <motion.div
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 8, ease: "linear", repeat: Infinity }}
                        className="absolute left-0 right-0 h-1 bg-cyan-400/50 shadow-[0_0_15px_#22d3ee] z-10"
                    ></motion.div>
                </div>

            </motion.div>
        </section>
    );
};

export default PuzzleWrapper;
