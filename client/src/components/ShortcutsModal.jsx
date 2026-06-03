import Modal from './Modal.jsx';

const SHORTCUTS = [
    { group: 'Placing numbers', items: [
        { keys: ['1', '–', '9'], desc: 'Place digit / write note (depends on mode)' },
        { keys: ['Shift', '+', '1-9'], desc: 'Invert mode: write a note (or a number while in Notes mode)' },
        { keys: ['0', '/', 'Backspace'], desc: 'Erase the selected cell' },
    ]},
    { group: 'Navigation', items: [
        { keys: ['↑', '↓', '←', '→'], desc: 'Move the selection' },
        { keys: ['Click'], desc: 'Select a cell' },
    ]},
    { group: 'Actions', items: [
        { keys: ['N'], desc: 'Toggle Notes mode' },
        { keys: ['H'], desc: 'Use a hint' },
        { keys: ['Ctrl', 'Z'], desc: 'Undo last move' },
        { keys: ['Ctrl', 'Shift', 'Z'], desc: 'Redo' },
        { keys: ['Space'], desc: 'Pause / resume' },
    ]},
    { group: 'Dialogs', items: [
        { keys: ['Esc'], desc: 'Close the current modal' },
        { keys: ['Tab', '/', 'Shift', 'Tab'], desc: 'Move focus inside a modal' },
        { keys: ['Enter'], desc: 'Activate the focused button' },
        { keys: ['←', '→'], desc: 'Previous / next step (in Learn Sudoku)' },
    ]},
];

export default function ShortcutsModal({ open, onClose }) {
    return (
        <Modal open={open} onClose={onClose} title="Keyboard Shortcuts">
            <div className="shortcuts-list">
                {SHORTCUTS.map((g) => (
                    <div key={g.group} className="shortcut-group">
                        <h3>{g.group}</h3>
                        {g.items.map((s, i) => (
                            <div key={i} className="shortcut-row">
                                <div className="shortcut-keys">
                                    {s.keys.map((k, j) =>
                                        ['+', '/', '–', '-'].includes(k)
                                            ? <span key={j} className="shortcut-sep">{k}</span>
                                            : <kbd key={j}>{k}</kbd>
                                    )}
                                </div>
                                <div className="shortcut-desc">{s.desc}</div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
            <div className="primary-row" style={{ marginTop: 16 }}>
                <button className="btn btn-primary" onClick={onClose} data-autofocus>Done</button>
            </div>
        </Modal>
    );
}
