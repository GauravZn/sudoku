import { useEffect, useRef, useState } from 'react';

const Icon = {
    undo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/></svg>,
    redo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 15-6.7L21 13"/></svg>,
    erase: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20H7L3 16c-.5-.5-.5-1.3 0-1.8L12.5 4.7c.5-.5 1.3-.5 1.8 0L20.3 11c.5.5.5 1.3 0 1.8L13 20"/></svg>,
    notes: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>,
    hint: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3v1h6v-1c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z"/></svg>,
    menu: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
    solve: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
    pencil: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h6v6H3z"/><path d="M15 3h6v6h-6z"/><path d="M3 15h6v6H3z"/><path d="M15 15h6v6h-6z"/></svg>,
    keyboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/></svg>,
};

export default function Controls({
    notesMode, onToggleNotes,
    onUndo, onRedo, canRedo,
    onErase, onHint, hintsRemaining,
    onCheck, onSolve, onAutoNotes, onShortcuts,
    onNew,
}) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!menuOpen) return;
        const onDocClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
        document.addEventListener('mousedown', onDocClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [menuOpen]);

    const run = (fn) => () => { setMenuOpen(false); fn && fn(); };

    return (
        <div className="controls">
            <div className="action-bar">
                <button className="tool-btn" onClick={onUndo} title="Undo (Ctrl+Z)" aria-label="Undo">
                    {Icon.undo}
                </button>
                <button
                    className="tool-btn"
                    onClick={onRedo}
                    disabled={!canRedo}
                    title="Redo (Ctrl+Shift+Z)"
                    aria-label="Redo"
                >
                    {Icon.redo}
                </button>
                <button className="tool-btn" onClick={onErase} title="Erase (Backspace)" aria-label="Erase">
                    {Icon.erase}
                </button>
                <button
                    className={`tool-btn${notesMode ? ' active' : ''}`}
                    onClick={onToggleNotes}
                    title="Notes mode (N) — Shift+1-9 inverts the mode for one press"
                    aria-label="Notes mode"
                    aria-pressed={notesMode}
                >
                    {Icon.notes}
                </button>
                <button className="tool-btn" onClick={onHint} title={`Hint (${hintsRemaining} left, press H)`} aria-label="Hint">
                    {Icon.hint}
                    {hintsRemaining > 0 && <span className="hint-badge">{hintsRemaining}</span>}
                </button>
                <div className="menu-wrap" ref={menuRef}>
                    <button
                        className="tool-btn"
                        onClick={() => setMenuOpen((v) => !v)}
                        title="More"
                        aria-label="More actions"
                        aria-haspopup="menu"
                        aria-expanded={menuOpen}
                    >
                        {Icon.menu}
                    </button>
                    {menuOpen && (
                        <div className="menu-popover" role="menu">
                            <button role="menuitem" onClick={run(onCheck)}>{Icon.check} Check grid</button>
                            <button role="menuitem" onClick={run(onAutoNotes)}>{Icon.pencil} Auto-pencil notes</button>
                            <button role="menuitem" onClick={run(onShortcuts)}>{Icon.keyboard} Keyboard shortcuts</button>
                            <div className="menu-divider" />
                            <button role="menuitem" onClick={run(onSolve)}>{Icon.solve} Reveal solution</button>
                        </div>
                    )}
                </div>
            </div>
            <button className="btn btn-primary" onClick={onNew}>New Game</button>
        </div>
    );
}
