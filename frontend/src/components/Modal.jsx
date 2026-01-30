import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './Modal.css';

const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    footer,
    wide,
    className = "",
    closeOnOverlayClick = true,
    showCloseButton = true
}) => {
    const modalRef = useRef(null);
    const previousActiveElement = useRef(null);

    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (isOpen) {
            // Store currently focused element
            previousActiveElement.current = document.activeElement;

            // Prevent body scroll without layout shift
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
            const scrollY = window.scrollY;

            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            document.body.style.paddingRight = `${scrollbarWidth}px`;
            document.body.style.overflow = 'hidden';

            // Focus the modal ONLY ONCE on open
            const timer = setTimeout(() => {
                if (modalRef.current && !modalRef.current.contains(document.activeElement)) {
                    modalRef.current.focus();
                }
            }, 100);

            // Handle escape key
            const handleEsc = (e) => {
                if (e.key === 'Escape') {
                    onCloseRef.current();
                }
            };
            document.addEventListener('keydown', handleEsc);

            return () => {
                clearTimeout(timer);
                document.removeEventListener('keydown', handleEsc);

                // Restore scroll position
                const savedScrollY = document.body.style.top;
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.width = '';
                document.body.style.paddingRight = '';
                document.body.style.overflow = '';

                if (savedScrollY) {
                    window.scrollTo(0, parseInt(savedScrollY || '0') * -1);
                }

                // Restore focus
                if (previousActiveElement.current && previousActiveElement.current.focus) {
                    previousActiveElement.current.focus();
                }
            };
        }
    }, [isOpen]); // Only depend on isOpen

    if (!isOpen) return null;

    const handleOverlayClick = () => {
        if (closeOnOverlayClick) {
            onClose();
        }
    };

    const modalContent = (
        <div
            className={`modal-overlay ${isOpen ? 'active' : ''}`}
            onClick={handleOverlayClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
        >
            <div
                ref={modalRef}
                className={`modal ${wide ? 'modal-wide' : ''} ${className}`}
                onClick={e => e.stopPropagation()}
                tabIndex={-1}
                role="document"
            >
                {title && (
                    <div className="modal-header">
                        <h2 id="modal-title">{title}</h2>
                        {showCloseButton && (
                            <button
                                type="button"
                                className="close-btn"
                                onClick={onClose}
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        )}
                    </div>
                )}
                <div className="modal-content">
                    {children}
                </div>
                {footer && (
                    <div className="modal-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );

    return createPortal(modalContent, document.getElementById('modal-root'));
};

export default Modal;
