import React from 'react';
import Modal from './Modal';
import { AlertCircle, Info, CheckCircle, HelpCircle, AlertTriangle, Trash2 } from 'lucide-react';
import './Modal.css';

const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title = "Are you sure?",
    message,
    type = 'warning', // warning, info, success, danger
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    loading = false
}) => {
    const getIcon = () => {
        const iconSize = 32;
        switch (type) {
            case 'danger':
                return <Trash2 size={iconSize} />;
            case 'warning':
                return <AlertTriangle size={iconSize} />;
            case 'success':
                return <CheckCircle size={iconSize} />;
            case 'info':
                return <Info size={iconSize} />;
            default:
                return <HelpCircle size={iconSize} />;
        }
    };

    const footer = (
        <div className="modal-confirm-footer">
            <button className="btn btn-neutral" onClick={onClose} disabled={loading}>
                {cancelLabel}
            </button>
            <button
                className={`btn ${type === 'danger' ? 'btn-danger-solid' : 'btn-primary-solid'}`}
                onClick={onConfirm}
                disabled={loading}
            >
                {loading ? (
                    <span className="btn-loading-flex">
                        <span className="spinner-mini"></span>
                        {confirmLabel}...
                    </span>
                ) : confirmLabel}
            </button>
        </div>
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={null}
            footer={footer}
            maxWidth="440px"
        >
            <div className={`premium-confirm-body type-${type}`}>
                <div className="confirm-icon-box">
                    {getIcon()}
                </div>
                <div className="confirm-text-content">
                    <h3>{title}</h3>
                    <p>{message}</p>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmationModal;
