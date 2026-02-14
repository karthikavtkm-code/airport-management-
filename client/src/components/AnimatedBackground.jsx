import React from 'react';
import { motion } from 'framer-motion';

const FloatingShape = ({ delay = 0, duration = 20, size = 'w-2 h-2', color = 'bg-cyan-400', startX = '0%', startY = '0%' }) => {
    return (
        <motion.div
            className={`${size} ${color} rounded-full absolute opacity-20 blur-sm`}
            style={{
                left: startX,
                top: startY,
            }}
            animate={{
                x: [0, 100, -50, 0],
                y: [0, -100, -200, 0],
                opacity: [0.2, 0.5, 0.3, 0.2],
            }}
            transition={{
                duration: duration,
                repeat: Infinity,
                delay: delay,
                ease: "linear",
            }}
        />
    );
};

const AnimatedBackground = ({ particleCount = 15, theme = 'light' }) => {
    const particles = Array.from({ length: particleCount });

    const colors = theme === 'light'
        ? ['bg-cyan-400', 'bg-blue-400', 'bg-slate-400']
        : ['bg-cyan-500', 'bg-blue-500', 'bg-purple-500'];

    const sizes = ['w-1 h-1', 'w-2 h-2', 'w-3 h-3'];

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Dotted Grid Background - Refined for visibility */}
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>

            {particles.map((_, index) => (
                <FloatingShape
                    key={index}
                    delay={index * 0.5}
                    duration={15 + Math.random() * 10}
                    size={sizes[Math.floor(Math.random() * sizes.length)]}
                    color={colors[Math.floor(Math.random() * colors.length)]}
                    startX={`${Math.random() * 100}%`}
                    startY={`${Math.random() * 100}%`}
                />
            ))}
        </div>
    );
};

export default AnimatedBackground;
