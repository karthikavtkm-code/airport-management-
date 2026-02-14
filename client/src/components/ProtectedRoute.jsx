import React from 'react';
import { Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

const ProtectedRoute = ({ children, levelId }) => {
    const { isLevelUnlocked } = useGame();

    if (!isLevelUnlocked(levelId)) {
        // If not unlocked, redirected to the previous puzzle or home
        // For simplicity, redirect to home if any level is locked
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
