import React from 'react';
import { ArrowLeft } from 'lucide-react';
import './BackButton.css';

const BackButton = ({ onClick, label = "Back" }) => {
    return (
        <button className="back-button" onClick={onClick}>
            <ArrowLeft size={18} />
            <span>{label}</span>
        </button>
    );
};

export default BackButton;
