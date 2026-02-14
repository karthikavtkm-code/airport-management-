import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaLock } from 'react-icons/fa';
import { useGame } from '../context/GameContext';

const GlobalNavigation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isLevelUnlocked } = useGame();

    // Define the journey milestones
    // path: current route
    // next: next route
    // step: step number
    // reqLevel: level required to proceed to 'next' (if applicable)
    // puzzleId: puzzle ID associated with this step (for checking if blocked)
    const journey = [
        { path: '/', next: '/intro', label: 'Welcome', step: 1 },
        { path: '/intro', next: '/puzzle/1', label: 'Identity', step: 1 },
        { path: '/puzzle/1', next: '/home', label: 'Auth Check', step: 1, reqLevel: 1 },

        { path: '/home', next: '/about', puzzle: '/puzzle/2', label: 'Home Base', step: 2, reqLevel: 2 },
        { path: '/puzzle/2', next: '/about', label: 'Decryption', step: 2, reqLevel: 2 },

        { path: '/about', next: '/learning', puzzle: '/puzzle/3', label: 'About', step: 3, reqLevel: 3 },
        { path: '/puzzle/3', next: '/learning', label: 'Decryption', step: 3, reqLevel: 3 },

        { path: '/learning', next: '/certifications', puzzle: '/puzzle/4', label: 'Education', step: 4, reqLevel: 4 },
        { path: '/puzzle/4', next: '/certifications', label: 'Decryption', step: 4, reqLevel: 4 },

        { path: '/certifications', next: '/skills', puzzle: '/puzzle/5', label: 'Certifications', step: 5, reqLevel: 5 },
        { path: '/puzzle/5', next: '/skills', label: 'Decryption', step: 5, reqLevel: 5 },

        { path: '/skills', next: '/projects', puzzle: '/puzzle/6', label: 'Skills', step: 6, reqLevel: 6 },
        { path: '/puzzle/6', next: '/projects', label: 'Decryption', step: 6, reqLevel: 6 },

        { path: '/projects', next: '/contact', puzzle: '/puzzle/7', label: 'Projects', step: 7, reqLevel: 7 },
        { path: '/puzzle/7', next: '/contact', label: 'Decryption', step: 7, reqLevel: 7 },

        { path: '/contact', next: '/final', label: 'Contact', step: 8, reqLevel: 8 },
        { path: '/final', next: '/', label: 'Complete', step: 8 }
    ];

    const currentStepConfig = journey.find(j => {
        // Handle dynamic puzzle routes if needed, though here we list them explicitly
        // If we had generic logic we'd regex match, but exact match works with the list above
        return j.path === location.pathname;
    });

    if (!currentStepConfig) return null;

    // Total main steps (1: Auth, 2: Home, 3: About, 4: Edu, 5: Certs, 6: Skills, 7: Proj, 8: Contact)
    const totalSteps = 8;

    const handleNext = () => {
        const { next, puzzle, reqLevel } = currentStepConfig;

        // If there's a required level to proceed to 'next'
        if (reqLevel) {
            // Check if level is unlocked
            if (isLevelUnlocked(reqLevel)) {
                navigate(next);
            } else {
                // Not unlocked
                // If there's a puzzle alternative (we are on a main page like Home)
                if (puzzle) {
                    navigate(puzzle);
                } else {
                    // We are likely ON the puzzle page and it's not solved yet
                    // Shake animation or alert?
                    // For now, simple alert or just stay put (maybe visual feedback later)
                    alert("Complete the current secure module to proceed.");
                }
            }
        } else {
            // No restriction (like Intro -> Puzzle 1)
            navigate(next);
        }
    };

    // Determine if we should show lock icon
    const isLocked = (() => {
        // If we need a level to go Next
        if (currentStepConfig.reqLevel) {
            return !isLevelUnlocked(currentStepConfig.reqLevel);
        }
        return false;
    })();

    // On Final page, maybe different text?
    const isFinal = location.pathname === '/final';

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-2"
            >
                {/* Step Indicator */}
                {!isFinal && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[10px] font-bold text-slate-400 uppercase tracking-[2px] bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-100 shadow-sm"
                    >
                        Step {currentStepConfig.step} of {totalSteps}
                    </motion.span>
                )}

                {/* Main Button */}
                <motion.button
                    onClick={handleNext}
                    whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(14, 165, 233, 0.4)" }}
                    whileTap={{ scale: 0.95 }}
                    className={`
                        group relative flex items-center gap-3 px-6 py-3.5 
                        rounded-full shadow-[0_10px_30px_-5px_rgba(15,23,42,0.3)] 
                        transition-all duration-300 border border-white/10
                        ${isFinal ? 'bg-slate-800' : 'bg-gradient-to-r from-slate-800 to-blue-600'}
                    `}
                >
                    {/* Glow Effect */}
                    <div className="absolute inset-0 rounded-full bg-blue-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />

                    <div className="relative flex items-center gap-2 text-white">
                        <span className="text-[13px] font-bold font-poppins tracking-[2px]">
                            {isFinal ? 'RESTART' : 'NEXT'}
                        </span>

                        {isLocked && !currentStepConfig.puzzle && !isFinal ? (
                            <FaLock size={12} className="text-white/70" />
                        ) : (
                            <FaArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        )}
                    </div>
                </motion.button>
            </motion.div>
        </AnimatePresence>
    );
};

export default GlobalNavigation;
