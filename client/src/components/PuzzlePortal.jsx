import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { FaLock, FaCheckCircle, FaPuzzlePiece, FaArrowRight } from 'react-icons/fa';

const PuzzlePortal = () => {
    const { level, completePuzzle, nextLevel, isPuzzleActive } = useGame();
    const [solved, setSolved] = useState(false);

    const puzzleData = [
        { title: "Solve to Begin", text: "Initiating System Core..." },
        { title: "Solve to know the developer", text: "Accessing Bio Module..." },
        { title: "Solve to view education path", text: "Loading Chronological Data..." },
        { title: "Solve to unlock certifications", text: "Verifying Credentials..." },
        { title: "Solve to unlock skills", text: "Mapping Technical Grid..." },
        { title: "Solve to see real projects", text: "Retrieving Mission Logs..." },
        { title: "Final puzzle — connect", text: "Establishing Connection..." }
    ];

    useEffect(() => {
        setSolved(false);
    }, [level]);

    const handleSolve = () => {
        setSolved(true);
        setTimeout(() => {
            completePuzzle();
        }, 800);
    };

    if (!isPuzzleActive) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-white/95 backdrop-blur-sm"
        >
            <div className="max-w-md w-full p-8 text-center">
                <AnimatePresence mode="wait">
                    {!solved ? (
                        <motion.div
                            key="puzzle"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 1.1, opacity: 0 }}
                            className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-2xl relative group"
                        >
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-cyan-200">
                                <FaPuzzlePiece />
                            </div>

                            <h2 className="text-2xl font-bold text-slate-800 mb-2">{puzzleData[level]?.title}</h2>
                            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mb-10">LEVEL 0{level + 1} // {puzzleData[level]?.text}</p>

                            {/* The Puzzle Tile */}
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleSolve}
                                className="w-32 h-32 mx-auto bg-slate-50 border-2 border-dashed border-cyan-200 rounded-[2rem] flex items-center justify-center cursor-pointer group-hover:border-cyan-500 group-hover:bg-cyan-50 transition-all duration-300 relative"
                            >
                                <div className="absolute inset-4 bg-white rounded-2xl shadow-sm flex items-center justify-center text-cyan-500 text-3xl">
                                    <FaLock className="group-hover:hidden" />
                                    <FaArrowRight className="hidden group-hover:block animate-pulse" />
                                </div>

                                {/* Puzzle Tabs visual */}
                                <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-white border border-cyan-100 rounded-full group-hover:bg-cyan-50 transition-colors"></div>
                            </motion.div>

                            <p className="mt-8 text-xs font-bold text-slate-400 font-mono tracking-tighter">CLICK TO ASSEMBLE PIECE</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="solved"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center"
                        >
                            <div className="w-24 h-24 bg-cyan-500 text-white rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-2xl shadow-cyan-200">
                                <FaCheckCircle />
                            </div>
                            <h2 className="text-3xl font-bold text-slate-800 mb-2">SOLVED</h2>
                            <p className="text-cyan-600 font-mono font-bold tracking-widest">ACCESS GRANTED</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default PuzzlePortal;
