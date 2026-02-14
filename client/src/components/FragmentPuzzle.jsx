import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaRedo, FaPuzzlePiece, FaLock, FaMicrochip, FaShieldAlt } from 'react-icons/fa';

const FragmentPuzzle = ({
    onComplete = () => console.log("Puzzle Completed!"),
    image = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop"
}) => {
    const gridSize = 3;
    const totalSlots = gridSize * gridSize;

    const [pieces, setPieces] = useState([]);
    const [board, setBoard] = useState(Array(totalSlots).fill(null));
    const [draggedPiece, setDraggedPiece] = useState(null);
    const [isComplete, setIsComplete] = useState(false);
    const [progress, setProgress] = useState(0);

    const initializePuzzle = () => {
        const initialPieces = Array.from({ length: totalSlots }, (_, i) => ({
            id: i,
            correctSlot: i,
            row: Math.floor(i / gridSize),
            col: i % gridSize
        }));

        setPieces([...initialPieces].sort(() => Math.random() - 0.5));
        setBoard(Array(totalSlots).fill(null));
        setIsComplete(false);
        setProgress(0);
    };

    useEffect(() => {
        initializePuzzle();
    }, []);

    const handleDragStart = (piece) => {
        setDraggedPiece(piece);
    };

    const handleDrop = (slotIndex) => {
        if (!draggedPiece) return;

        if (draggedPiece.correctSlot === slotIndex) {
            const newBoard = [...board];
            newBoard[slotIndex] = draggedPiece;
            setBoard(newBoard);

            const newPieces = pieces.filter(p => p.id !== draggedPiece.id);
            setPieces(newPieces);

            const newProgress = Math.round(((totalSlots - newPieces.length) / totalSlots) * 100);
            setProgress(newProgress);

            if (newPieces.length === 0) {
                setIsComplete(true);
                setTimeout(onComplete, 2000);
            }
        }
        setDraggedPiece(null);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#f8fbff] to-[#eef6fb] text-[#1e293b] font-inter flex flex-col items-center py-12 px-6">
            <div className="max-w-[1100px] w-full flex flex-col">

                {/* Header Section */}
                <div className="flex flex-col mb-12 w-full">
                    <div className="flex justify-between items-center mb-6">
                        <div className="px-4 py-1.5 bg-cyan-50 border border-cyan-100 rounded-lg">
                            <span className="text-[10px] font-bold text-cyan-600 uppercase tracking-widest">
                                Clearance Level 0/7
                            </span>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05, backgroundColor: '#f1f5f9' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={initializePuzzle}
                            className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 shadow-sm transition-all"
                        >
                            <FaRedo size={14} />
                        </motion.button>
                    </div>

                    <div className="text-left">
                        <h1 className="text-3xl font-bold text-slate-800 mb-4">
                            Construct System <span className="text-cyan-600">Fragments</span>
                        </h1>
                        <div className="relative w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-cyan-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                        <div className="flex justify-between mt-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reconstruction Progress</span>
                            <span className="text-xs font-bold text-cyan-600">{progress}%</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start w-full">

                    {/* Left Side: Puzzle Grid */}
                    <div className="flex flex-col items-center">
                        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                            <div className="grid grid-cols-3 gap-3">
                                {board.map((slot, index) => (
                                    <div
                                        key={index}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => handleDrop(index)}
                                        className={`
                                            w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-2 transition-all duration-300 flex items-center justify-center relative overflow-hidden
                                            ${slot ? 'border-cyan-200 shadow-sm' : 'border-dashed border-slate-300 bg-[#f1f5f9] hover:border-cyan-300 hover:bg-cyan-50'}
                                        `}
                                    >
                                        {!slot && <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                                        {slot && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="w-full h-full"
                                                style={{
                                                    backgroundImage: `url("${image}")`,
                                                    backgroundSize: '300% 300%',
                                                    backgroundPosition: `${(slot.col * 50)}% ${(slot.row * 50)}%`,
                                                    backgroundRepeat: 'no-repeat'
                                                }}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Fragment Reservoir */}
                    <div className="space-y-6 flex flex-col">
                        <div className="bg-white p-10 rounded-[20px] border border-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
                            <div className="flex items-center gap-3 mb-4">
                                <FaPuzzlePiece className="text-cyan-500" />
                                <h3 className="text-xl font-bold text-slate-800">Fragment Reservoir</h3>
                            </div>
                            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                                Drag components into correct matrix slots to unlock access.
                            </p>

                            <div className="grid grid-cols-3 gap-4">
                                <AnimatePresence>
                                    {pieces.map((piece) => (
                                        <motion.div
                                            key={piece.id}
                                            draggable
                                            onDragStart={() => handleDragStart(piece)}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.95 }}
                                            className="aspect-square rounded-xl border border-slate-100 bg-white shadow-sm cursor-grab active:cursor-grabbing overflow-hidden relative group"
                                            style={{
                                                backgroundImage: `url("${image}")`,
                                                backgroundSize: '300% 300%',
                                                backgroundPosition: `${(piece.col * 50)}% ${(piece.row * 50)}%`,
                                                backgroundRepeat: 'no-repeat'
                                            }}
                                        >
                                            <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>

                                {pieces.length === 0 && (
                                    <div className="col-span-3 h-32 flex flex-col items-center justify-center border-2 border-dashed border-cyan-100 rounded-2xl bg-cyan-50/30">
                                        <FaCheckCircle className="text-cyan-500 text-2xl mb-2" />
                                        <p className="text-cyan-600 font-bold text-[10px] uppercase tracking-widest underline decoration-cyan-200 underline-offset-4">Identity Unlocked</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-4 transition-all hover:bg-slate-100/50">
                            <div className="p-2 bg-white rounded-lg text-cyan-500 border border-slate-200">
                                <FaShieldAlt size={14} />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-800 text-sm mb-1">System Verification</h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                    Placement triggers immediate decryption of developer records. Follow the structural grid logic to proceed.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Success Overlay */}
            <AnimatePresence>
                {isComplete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-50 bg-[#eef6fb]/80 backdrop-blur-md flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white p-12 rounded-[40px] border border-cyan-100 shadow-[0_20px_50px_rgba(14,165,233,0.1)] flex flex-col items-center max-w-sm w-full"
                        >
                            <div className="w-20 h-20 bg-cyan-500 rounded-full flex items-center justify-center text-white mb-8 shadow-lg shadow-cyan-200">
                                <FaCheckCircle size={32} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-3">Identity Verified</h2>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mb-10">Accessing Core Dossier...</p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onComplete}
                                className="w-full py-4 bg-cyan-500 text-white font-bold rounded-2xl shadow-lg shadow-cyan-100 hover:bg-cyan-600 transition-all"
                            >
                                Enter Portfolio
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FragmentPuzzle;
