import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const GameProvider = ({ children }) => {
    // Track which levels have been SOLVED/UNLOCKED
    // Levels: 
    // 1: home
    // 2: about
    // 3: learning
    // 4: certifications
    // 5: skills
    // 6: projects
    // 7: contact
    const [unlockedLevels, setUnlockedLevels] = useState([]);

    // Load progress
    useEffect(() => {
        const savedProgress = localStorage.getItem('portfolio_master_gamified');
        if (savedProgress) {
            const { unlocked } = JSON.parse(savedProgress);
            setUnlockedLevels(unlocked || []);
        }
    }, []);

    // Save progress
    useEffect(() => {
        localStorage.setItem('portfolio_master_gamified', JSON.stringify({
            unlocked: unlockedLevels
        }));
    }, [unlockedLevels]);

    const unlockLevel = (levelId) => {
        if (!unlockedLevels.includes(levelId)) {
            setUnlockedLevels(prev => [...prev, levelId]);
        }
    };

    const isLevelUnlocked = (levelId) => {
        return unlockedLevels.includes(levelId);
    };

    const resetGame = () => {
        setUnlockedLevels([]);
        localStorage.removeItem('portfolio_master_gamified');
    };

    return (
        <GameContext.Provider value={{
            unlockedLevels,
            unlockLevel,
            isLevelUnlocked,
            resetGame
        }}>
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error('useGame must be used within a GameProvider');
    return context;
};
