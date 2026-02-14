import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaStar, FaArrowRight, FaRedo } from 'react-icons/fa';

const FinalPage = () => {
    const [rating, setRating] = useState(0);
    const [hoveredStar, setHoveredStar] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if (rating > 0) {
            // Here you can add logic to send feedback to backend
            console.log({ rating, feedback });
            setSubmitted(true);
            setTimeout(() => {
                setSubmitted(false);
                setRating(0);
                setFeedback('');
            }, 3000);
        }
    };

    const handleReview = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 flex items-center justify-center p-6 overflow-hidden relative">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute top-20 left-20 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute bottom-20 right-20 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl"
                />
            </div>

            {/* Main Content Card */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative max-w-[750px] w-full bg-white/80 backdrop-blur-xl rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white/50 overflow-hidden"
                style={{
                    boxShadow: '0 20px 60px -15px rgba(59, 130, 246, 0.15), 0 0 0 1px rgba(255,255,255,0.5)'
                }}
            >
                {/* AI Assistant Section */}
                <div className="relative pt-12 pb-8 px-8 text-center">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="relative inline-block"
                    >
                        {/* Glow Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/30 to-purple-400/30 rounded-full blur-2xl scale-150" />

                        {/* AI Assistant */}
                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                            className="relative w-32 h-32 mx-auto mb-4"
                        >
                            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-6xl shadow-lg">
                                🤖
                            </div>
                        </motion.div>

                        {/* Speech Bubble */}
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
                            className="absolute -top-2 -right-8 bg-white px-4 py-2 rounded-full shadow-lg border border-blue-100"
                        >
                            <span className="text-xs font-bold text-blue-600 whitespace-nowrap">Session Complete ✨</span>
                            <div className="absolute bottom-0 left-4 w-3 h-3 bg-white border-l border-b border-blue-100 transform rotate-45 translate-y-1/2" />
                        </motion.div>
                    </motion.div>

                    {/* Heading */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.6 }}
                        className="text-5xl font-black text-slate-800 mb-3 font-poppins"
                    >
                        Thank You 👋
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="text-xl text-slate-500 font-medium mb-8"
                    >
                        for exploring my portfolio
                    </motion.p>

                    {/* Subheading */}
                    <motion.h2
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.6 }}
                        className="text-2xl font-bold text-slate-700 mb-3"
                    >
                        How was your experience?
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.6 }}
                        className="text-slate-500 text-sm leading-relaxed max-w-md mx-auto mb-8"
                    >
                        I hope you enjoyed exploring my projects, skills, and journey.
                        Your feedback means a lot to me.
                    </motion.p>
                </div>

                {/* Feedback Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="px-8 pb-8"
                >
                    {/* Star Rating */}
                    <div className="flex justify-center gap-3 mb-6">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <motion.button
                                key={star}
                                whileHover={{ scale: 1.2, rotate: 10 }}
                                whileTap={{ scale: 0.9 }}
                                onMouseEnter={() => setHoveredStar(star)}
                                onMouseLeave={() => setHoveredStar(0)}
                                onClick={() => setRating(star)}
                                className="focus:outline-none"
                            >
                                <FaStar
                                    size={40}
                                    className={`transition-all duration-200 ${star <= (hoveredStar || rating)
                                            ? 'text-yellow-400 drop-shadow-[0_2px_8px_rgba(250,204,21,0.5)]'
                                            : 'text-slate-200'
                                        }`}
                                />
                            </motion.button>
                        ))}
                    </div>

                    {/* Textarea */}
                    <motion.textarea
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Share your thoughts..."
                        rows={4}
                        className="w-full px-5 py-4 bg-slate-50/50 border border-slate-200 rounded-2xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 transition-all duration-300 resize-none text-sm"
                    />

                    {/* Buttons */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSubmit}
                            disabled={rating === 0}
                            className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all duration-300 ${rating === 0
                                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40'
                                }`}
                        >
                            {submitted ? (
                                <>✓ Submitted!</>
                            ) : (
                                <>
                                    Submit Feedback
                                    <FaArrowRight size={14} />
                                </>
                            )}
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleReview}
                            className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-bold text-sm uppercase tracking-wider hover:border-blue-400 hover:text-blue-600 transition-all duration-300"
                        >
                            <FaRedo size={12} />
                            Review Again
                        </motion.button>
                    </div>
                </motion.div>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1, duration: 0.6 }}
                    className="py-6 px-8 bg-gradient-to-r from-slate-50 to-blue-50/30 border-t border-slate-100"
                >
                    <p className="text-center text-xs text-slate-400 font-medium">
                        Built with passion by <span className="text-blue-600 font-bold">Karthika V</span> ✨
                    </p>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default FinalPage;
