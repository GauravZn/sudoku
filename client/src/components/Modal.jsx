import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, children, footer, cardClass = '' }) {
    const cardRef = useRef(null);
    const lastFocusRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const card = cardRef.current;
        if (!card) return;

        lastFocusRef.current = document.activeElement;

        // Auto-focus primary action, falling back to first focusable element.
        // Defer one frame so the modal is mounted before we measure.
        const id = requestAnimationFrame(() => {
            const target =
                card.querySelector('[data-autofocus]') ||
                card.querySelector('.btn-primary') ||
                card.querySelector(FOCUSABLE) ||
                card;
            target.focus({ preventScroll: true });
        });

        const handler = (e) => {
            if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
            if (e.key !== 'Tab') return;

            const focusables = Array.from(card.querySelectorAll(FOCUSABLE))
                .filter((el) => el.offsetParent !== null);
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            const active = document.activeElement;

            if (e.shiftKey) {
                if (active === first || !card.contains(active)) {
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if (active === last || !card.contains(active)) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        window.addEventListener('keydown', handler);

        return () => {
            cancelAnimationFrame(id);
            window.removeEventListener('keydown', handler);
            // Restore focus to whatever opened the modal
            const prev = lastFocusRef.current;
            if (prev && typeof prev.focus === 'function') {
                try { prev.focus({ preventScroll: true }); } catch (e) {}
            }
        };
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div
            className="modal show"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div
                className={`modal-card ${cardClass}`.trim()}
                ref={cardRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={title || 'Dialog'}
            >
                {title && (
                    <div className="modal-head">
                        <h2>{title}</h2>
                        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
                    </div>
                )}
                {children}
                {footer && <div className="primary-row" style={{ marginTop: 16 }}>{footer}</div>}
            </div>
        </div>
    );
}
