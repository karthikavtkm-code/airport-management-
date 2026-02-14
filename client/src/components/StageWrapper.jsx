import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import JigsawPuzzle from './JigsawPuzzle';

const StageWrapper = ({ stageNumber, title, children, puzzleImage, skipPuzzle }) => {
    const { solvedStages, completePuzzle } = useGame();

    const isSolved = solvedStages.includes(stageNumber) || skipPuzzle;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f8fbff] to-[#eef6fb] text-[#1e293b] font-inter relative">
            <div className="pb-24 relative z-10">
                <AnimatePresence mode="wait">
                    {!isSolved ? (
                        <motion.div
                            key="puzzle"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            className="max-w-[1100px] mx-auto px-6 pt-20"
                        >
                            <div className="text-center mb-12">
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] rounded-lg mb-6 shadow-sm"
                                >
                                    <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></div>
                                    Clearance Level {stageNumber} // Subsystem Unlock
                                </motion.div>
                                <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-6 font-poppins tracking-tight">
                                    Reconstruct <span className="text-cyan-600">Fragments</span>
                                </h1>
                                <p className="text-slate-500 text-sm font-medium opacity-70">
                                    Verify structural integrity to access digital dossier
                                </p>
                            </div>

                            <div className="bg-white p-4 md:p-8 rounded-[40px] border border-slate-200 shadow-[0_8px_32px_rgba(0,0,0,0.05)] relative overflow-hidden">
                                <JigsawPuzzle
                                    puzzleImage={puzzleImage || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop"}
                                    levelName={title}
                                    levelNumber={stageNumber}
                                    onComplete={() => completePuzzle(stageNumber)}
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8 }}
                        >
                            {children}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default StageWrapper;
