import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaGithub, FaLinkedin, FaEnvelope, FaBitbucket, FaDev, FaCheckCircle, FaHome, FaFolderOpen } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ThankYou = () => {
    const navigate = useNavigate();
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        setShowConfetti(true);
        // Auto-hide confetti after animation
        const timer = setTimeout(() => setShowConfetti(false), 3000);
        return () => clearTimeout(timer);
    }, []);

    const socialLinks = [
        {
            icon: FaGithub,
            url: 'https://github.com/karthikavtkm-code',
            label: 'GitHub',
            color: 'hover:bg-gray-800'
        },
        {
            icon: FaBitbucket,
            url: 'https://bitbucket.org/public_dev1/',
            label: 'Bitbucket',
            color: 'hover:bg-blue-600'
        },
        {
            icon: FaDev,
            url: 'https://dev.to',
            label: 'Dev Community',
            color: 'hover:bg-gray-900'
        },
        {
            icon: FaLinkedin,
            url: 'https://linkedin.com',
            label: 'LinkedIn',
            color: 'hover:bg-blue-700'
        },
        {
            icon: FaEnvelope,
            url: 'mailto:karthikavtkm@gmail.com',
            label: 'Email',
            color: 'hover:bg-red-500'
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                delayChildren: 0.3,
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: 'spring',
                stiffness: 100
            }
        }
    };

    return (
        <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center">
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-teal-50 animate-gradient-shift">
                {/* Overlay Pattern */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `radial-gradient(circle at 25px 25px, rgba(99, 102, 241, 0.1) 2%, transparent 0%), 
                                         radial-gradient(circle at 75px 75px, rgba(168, 85, 247, 0.1) 2%, transparent 0%)`,
                        backgroundSize: '100px 100px'
                    }}></div>
                </div>
            </div>

            {/* Floating Orbs */}
            <motion.div
                className="absolute top-20 left-20 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl"
                animate={{
                    x: [0, 50, 0],
                    y: [0, 30, 0],
                    scale: [1, 1.1, 1]
                }}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            <motion.div
                className="absolute bottom-20 right-20 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl"
                animate={{
                    x: [0, -50, 0],
                    y: [0, -30, 0],
                    scale: [1, 1.2, 1]
                }}
                transition={{
                    duration: 10,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            <motion.div
                className="absolute top-1/2 left-1/2 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl"
                animate={{
                    x: [-50, 50, -50],
                    y: [-30, 30, -30],
                    scale: [1, 1.15, 1]
                }}
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            {/* Main Content */}
            <motion.div
                className="relative z-10 max-w-4xl mx-auto px-6 py-12 text-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Success Icon */}
                <motion.div
                    variants={itemVariants}
                    className="mb-8 flex justify-center"
                >
                    <motion.div
                        className="relative"
                        animate={{
                            scale: [1, 1.1, 1],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    >
                        <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/50">
                            <FaCheckCircle className="text-white text-5xl" />
                        </div>
                        {/* Pulse Ring */}
                        <motion.div
                            className="absolute inset-0 rounded-full border-4 border-emerald-400"
                            animate={{
                                scale: [1, 1.5],
                                opacity: [0.8, 0]
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeOut"
                            }}
                        />
                    </motion.div>
                </motion.div>

                {/* Main Heading */}
                <motion.h1
                    variants={itemVariants}
                    className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 mb-4 font-poppins"
                >
                    Thank You for Visiting!
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                    variants={itemVariants}
                    className="text-lg md:text-xl text-slate-600 mb-8 font-medium max-w-2xl mx-auto"
                >
                    Your time and support mean a lot to me. I appreciate you taking the time to explore my work.
                </motion.p>

                {/* Confirmation Message */}
                <motion.div
                    variants={itemVariants}
                    className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl border border-white/50 mb-10 max-w-2xl mx-auto"
                >
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <h2 className="text-xl md:text-2xl font-bold text-slate-800">Message Received!</h2>
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    </div>
                    <p className="text-slate-600 text-sm md:text-base">
                        Your message has been successfully submitted. I'll get back to you as soon as possible.
                    </p>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    variants={itemVariants}
                    className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
                >
                    <motion.button
                        onClick={() => navigate('/')}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-blue-500/50 overflow-hidden transition-all duration-300"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative flex items-center justify-center gap-3">
                            <FaHome className="text-xl" />
                            <span>Back to Home</span>
                        </div>
                    </motion.button>

                    <motion.button
                        onClick={() => navigate('/projects')}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="group relative px-8 py-4 bg-white text-slate-700 rounded-2xl font-bold text-lg shadow-xl border-2 border-slate-200 hover:border-purple-400 overflow-hidden transition-all duration-300"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative flex items-center justify-center gap-3">
                            <FaFolderOpen className="text-xl" />
                            <span>View Projects</span>
                        </div>
                    </motion.button>
                </motion.div>

                {/* Social Media Links */}
                <motion.div variants={itemVariants}>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">
                        Connect With Me
                    </h3>
                    <div className="flex justify-center gap-4 flex-wrap">
                        {socialLinks.map((social, index) => (
                            <motion.a
                                key={index}
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                whileHover={{ scale: 1.1, y: -5 }}
                                whileTap={{ scale: 0.9 }}
                                className={`w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-600 shadow-lg border border-slate-100 transition-all duration-300 ${social.color} hover:text-white group`}
                                title={social.label}
                            >
                                <social.icon className="text-2xl" />
                            </motion.a>
                        ))}
                    </div>
                </motion.div>

                {/* Decorative Line */}
                <motion.div
                    variants={itemVariants}
                    className="mt-12 mb-8"
                >
                    <div className="w-32 h-1 bg-gradient-to-r from-transparent via-purple-400 to-transparent mx-auto rounded-full"></div>
                </motion.div>

                {/* Footer */}
                <motion.footer
                    variants={itemVariants}
                    className="text-slate-500 text-sm font-medium"
                >
                    <p className="flex items-center justify-center gap-2 flex-wrap">
                        <span>© 2026 Karthika V</span>
                        <span className="hidden sm:inline">|</span>
                        <span className="flex items-center gap-2">
                            Built with Passion and Code
                            <motion.span
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                            >
                                ❤️
                            </motion.span>
                        </span>
                    </p>
                </motion.footer>
            </motion.div>

            {/* Floating Particles */}
            {showConfetti && (
                <div className="absolute inset-0 pointer-events-none">
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-2 h-2 rounded-full"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                                backgroundColor: ['#3b82f6', '#8b5cf6', '#14b8a6', '#ec4899'][Math.floor(Math.random() * 4)]
                            }}
                            animate={{
                                y: [0, -100, -200],
                                opacity: [1, 0.8, 0],
                                scale: [1, 1.5, 0]
                            }}
                            transition={{
                                duration: 2,
                                delay: Math.random() * 0.5,
                                ease: "easeOut"
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Custom CSS for gradient animation */}
            <style jsx>{`
                @keyframes gradient-shift {
                    0%, 100% {
                        background-position: 0% 50%;
                    }
                    50% {
                        background-position: 100% 50%;
                    }
                }
                .animate-gradient-shift {
                    background-size: 200% 200%;
                    animation: gradient-shift 15s ease infinite;
                }
            `}</style>
        </div>
    );
};

export default ThankYou;
