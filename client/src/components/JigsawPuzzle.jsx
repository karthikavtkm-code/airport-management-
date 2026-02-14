import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaLock, FaPuzzlePiece } from 'react-icons/fa';

const JigsawPuzzle = ({
    puzzleImage,
    gridSize = 3,
    onComplete,
    levelName = "Level",
    levelNumber = 0
}) => {
    const [pieces, setPieces] = useState([]);
    const [placedPieces, setPlacedPieces] = useState([]);
    const [selectedPiece, setSelectedPiece] = useState(null);
    const [isComplete, setIsComplete] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [errorSlot, setErrorSlot] = useState(null);

    const [pieceSize, setPieceSize] = useState(90);

    useEffect(() => {
        const updateSize = () => {
            const width = window.innerWidth;
            if (width < 640) setPieceSize(70);
            else if (width < 768) setPieceSize(80);
            else setPieceSize(90);
        };
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, []);

    useEffect(() => {
        setIsLoading(true);
        const img = new Image();
        img.src = puzzleImage;
        img.onload = () => {
            setImageLoaded(true);
            setIsLoading(false);
        };
        img.onerror = () => {
            setIsLoading(false);
        };
    }, [puzzleImage]);

    useEffect(() => {
        const totalPieces = gridSize * gridSize;
        const pieceArray = Array.from({ length: totalPieces }, (_, index) => ({
            id: index,
            correctPosition: index,
            currentPosition: null,
            row: Math.floor(index / gridSize),
            col: index % gridSize
        }));

        const shuffled = [...pieceArray].sort(() => Math.random() - 0.5);
        setPieces(shuffled);
        setPlacedPieces(Array(totalPieces).fill(null));
        setIsComplete(false);
    }, [gridSize]);

    useEffect(() => {
        if (placedPieces.length === 0) return;

        const isAllPlaced = placedPieces.every((piece, index) => {
            return piece !== null && piece.correctPosition === index;
        });

        const filledCount = placedPieces.filter(p => p !== null).length;

        if (isAllPlaced && filledCount === gridSize * gridSize && !isComplete) {
            setIsComplete(true);
            setTimeout(() => {
                onComplete();
            }, 1500);
        }
    }, [placedPieces, gridSize, onComplete, isComplete]);

    const handlePlacement = (piece, targetIndex) => {
        if (piece.correctPosition === targetIndex) {
            const newPlacedPieces = [...placedPieces];
            newPlacedPieces[targetIndex] = piece;
            setPlacedPieces(newPlacedPieces);

            setPieces(pieces.filter(p => p.id !== piece.id));
            setSelectedPiece(null);
            setErrorSlot(null);
        } else {
            setErrorSlot(targetIndex);
            setTimeout(() => setErrorSlot(null), 500);
            setSelectedPiece(null);
        }
    };

    const handleSelectPiece = (piece) => {
        if (selectedPiece && selectedPiece.id === piece.id) {
            setSelectedPiece(null);
        } else {
            setSelectedPiece(piece);
        }
    };

    const handleGridClick = (index) => {
        if (selectedPiece && !placedPieces[index]) {
            handlePlacement(selectedPiece, index);
        }
    };

    const handleDragStart = (e, piece) => {
        e.dataTransfer.setData("text/plain", piece.id);
        e.dataTransfer.effectAllowed = "move";
        setSelectedPiece(piece);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = (e, index) => {
        e.preventDefault();
        const pieceId = parseInt(e.dataTransfer.getData("text/plain"));
        const piece = pieces.find(p => p.id === pieceId);

        if (piece && !placedPieces[index]) {
            handlePlacement(piece, index);
        }
    };

    const resetPuzzle = () => {
        const totalPieces = gridSize * gridSize;
        const pieceArray = Array.from({ length: totalPieces }, (_, index) => ({
            id: index,
            correctPosition: index,
            currentPosition: null,
            row: Math.floor(index / gridSize),
            col: index % gridSize
        }));
        const shuffled = [...pieceArray].sort(() => Math.random() - 0.5);
        setPieces(shuffled);
        setPlacedPieces(Array(totalPieces).fill(null));
        setIsComplete(false);
    };

    if (isLoading) {
        return (
            <div className="w-full flex flex-col items-center justify-center py-12">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Fragments...</p>
            </div>
        );
    }

    const syncPercentage = Math.round((placedPieces.filter(p => p !== null).length / (gridSize * gridSize)) * 100);

    return (
        <div className="relative w-full max-w-[1100px] mx-auto font-inter px-6">
            {/* Header Section */}
            <div className="flex flex-col mb-12">
                <div className="flex justify-between items-center mb-6">
                    <div className="px-4 py-1.5 bg-cyan-50 border border-cyan-100 rounded-lg">
                        <span className="text-[10px] font-bold text-cyan-600 uppercase tracking-widest">
                            {levelName} // Level {levelNumber}
                        </span>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05, backgroundColor: '#f1f5f9' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={resetPuzzle}
                        className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 shadow-sm transition-all"
                    >
                        <FaRedo size={14} />
                    </motion.button>
                </div>

                <div className="text-left">
                    <h2 className="text-3xl font-bold text-slate-800 mb-4">
                        Construct System <span className="text-cyan-600">Fragments</span>
                    </h2>
                    <div className="relative w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-cyan-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${syncPercentage}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                    <div className="flex justify-between mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Synchronization Progress</span>
                        <span className="text-xs font-bold text-cyan-600">{syncPercentage}%</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start justify-center">
                {/* Puzzle Board Area */}
                <div className="flex flex-col items-center">
                    <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.06)] relative overflow-hidden group">
                        <div
                            className="grid"
                            style={{
                                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                                width: `${pieceSize * gridSize}px`,
                                height: `${pieceSize * gridSize}px`
                            }}
                        >
                            {Array.from({ length: gridSize * gridSize }).map((_, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleGridClick(index)}
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, index)}
                                    className={`
                                        relative border-[1px] transition-all duration-300
                                        ${placedPieces[index] ? 'border-white/0' : 'bg-[#f1f5f9] border-dashed border-slate-300 hover:border-cyan-300 hover:bg-cyan-50 cursor-pointer'}
                                        ${errorSlot === index ? 'bg-red-50 border-red-200 animate-shake' : ''}
                                    `}
                                    style={{
                                        width: `${pieceSize}px`,
                                        height: `${pieceSize}px`,
                                    }}
                                >
                                    {!placedPieces[index] && (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-1 h-1 rounded-full bg-slate-300" />
                                        </div>
                                    )}

                                    {placedPieces[index] && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="w-full h-full"
                                            style={{
                                                backgroundImage: `url("${puzzleImage}")`,
                                                backgroundSize: `${pieceSize * gridSize}px ${pieceSize * gridSize}px`,
                                                backgroundPosition: `-${placedPieces[index].col * pieceSize}px -${placedPieces[index].row * pieceSize}px`,
                                                backgroundRepeat: 'no-repeat',
                                            }}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                            System Matrix // Stable
                        </p>
                    </div>
                </div>

                {/* Reservoir Area */}
                <div className="w-full">
                    <div className="bg-white p-10 rounded-[24px] border border-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.06)] relative overflow-hidden group">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-cyan-500 shadow-sm">
                                <FaPuzzlePiece size={16} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-800">Fragment Reservoir</h4>
                        </div>
                        <p className="text-slate-500 text-sm mb-10 leading-relaxed font-inter">
                            Drag system components into their respective matrix slots to verify identity.
                        </p>

                        {!isComplete ? (
                            <div className="grid grid-cols-3 gap-4 min-h-[300px] content-start">
                                <AnimatePresence>
                                    {pieces.map((piece) => (
                                        <motion.div
                                            key={piece.id}
                                            layoutId={`piece-${piece.id}`}
                                            onClick={() => handleSelectPiece(piece)}
                                            draggable={true}
                                            onDragStart={(e) => handleDragStart(e, piece)}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            className={`
                                                aspect-square rounded-xl overflow-hidden border transition-all duration-300 cursor-grab active:cursor-grabbing
                                                ${selectedPiece?.id === piece.id ? 'border-cyan-500 shadow-lg scale-105 z-10' : 'border-slate-100 shadow-sm'}
                                            `}
                                            style={{
                                                backgroundImage: `url("${puzzleImage}")`,
                                                backgroundSize: `${pieceSize * gridSize}px ${pieceSize * gridSize}px`,
                                                backgroundPosition: `-${piece.col * pieceSize}px -${piece.row * pieceSize}px`,
                                                backgroundRepeat: 'no-repeat'
                                            }}
                                        >
                                            <div className="absolute inset-0 bg-cyan-500/5 opacity-0 hover:opacity-100 transition-opacity"></div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                {pieces.length === 0 && (
                                    <div className="col-span-3 h-48 flex flex-col items-center justify-center border-2 border-dashed border-cyan-100 rounded-2xl bg-cyan-50/20">
                                        <FaCheckCircle className="text-cyan-500 text-3xl mb-4" />
                                        <p className="text-cyan-600 font-bold text-[10px] uppercase tracking-widest">Verification Complete</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center animate-pulse">
                                <FaCheckCircle className="text-cyan-500 text-5xl mb-6 drop-shadow-sm" />
                                <p className="text-slate-800 font-bold text-lg tracking-tight">System Unified</p>
                                <p className="text-cyan-600/60 text-[10px] uppercase tracking-widest mt-2 font-bold">Synchronizing Complete</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-8 flex items-start gap-4 px-4">
                        <div className="p-2 bg-cyan-50 rounded-lg text-cyan-600 border border-cyan-100 shadow-sm">
                            <FaLock size={14} />
                        </div>
                        <div className="flex flex-col">
                            <h5 className="font-bold text-slate-800 text-sm mb-1">Structural Decryption</h5>
                            <p className="text-[11px] text-slate-500 leading-relaxed font-inter">
                                Isolated bits of the core dossier must be aligned within the matrix for full decryption and access.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Animation Overlay - Light Mode */}
            <AnimatePresence>
                {isComplete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#eef6fb]/80 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white p-12 rounded-[40px] border border-cyan-100 shadow-[0_20px_50px_rgba(14,165,233,0.1)] flex flex-col items-center max-w-sm w-full"
                        >
                            <motion.div
                                initial={{ scale: 0, rotate: -20 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", damping: 12 }}
                                className="w-20 h-20 bg-cyan-500 rounded-full flex items-center justify-center mb-8 shadow-lg shadow-cyan-200"
                            >
                                <FaCheckCircle size={32} className="text-white" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-3">Identity Verified</h2>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Accessing Core Dossier...</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default JigsawPuzzle;
