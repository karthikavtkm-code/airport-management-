import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { FaTrophy, FaRedo, FaHome } from 'react-icons/fa';
import StageWrapper from './StageWrapper';

const Completion = () => {
    const { resetGame, leaveStage } = useGame();

    return (
        <StageWrapper
            stageNumber={7}
            title="System Authorized"
            puzzleImage="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop"
            skipPuzzle={true}
        >
            <section className="flex flex-col items-center justify-center py-20 px-6 text-center">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-32 h-32 bg-cyan-500 rounded-full flex items-center justify-center text-white text-5xl mb-10 shadow-2xl shadow-cyan-200"
                >
                    <FaTrophy />
                </motion.div>

                <h1 className="text-5xl font-bold text-slate-900 mb-6 font-poppins">
                    Portfolio <span className="text-cyan-500">Decrypted</span>
                </h1>

                <p className="text-xl text-slate-500 max-w-2xl mb-16 leading-relaxed font-inter">
                    Mission Accomplished. You have successfully navigated through all security layers and gained full clearance to Karthika V's professional repository.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-xl">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={leaveStage}
                        className="px-8 py-5 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl"
                    >
                        <FaHome /> Return to Welcome
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={resetGame}
                        className="px-8 py-5 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg hover:bg-slate-50"
                    >
                        <FaRedo /> Reset System Progress
                    </motion.button>
                </div>

                <div className="mt-24 p-8 bg-cyan-50 border border-cyan-100 rounded-[3rem] max-w-4xl w-full">
                    <h3 className="text-sm font-bold text-cyan-700 uppercase tracking-widest mb-4">Transmission Log: 100% Complete</h3>
                    <div className="flex justify-between items-center text-[10px] font-mono text-cyan-600 opacity-60">
                        <span>DATA_SYNC: SUCCESS</span>
                        <span>SECURITY_LAYER: OPEN</span>
                        <span>CLEARANCE: ADMIN</span>
                    </div>
                    <div className="w-full h-1 bg-slate-200 mt-4 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 1 }}
                            className="h-full bg-cyan-500"
                        ></motion.div>
                    </div>
                </div>
            </section>
        </StageWrapper>
    );
};

export default Completion;
