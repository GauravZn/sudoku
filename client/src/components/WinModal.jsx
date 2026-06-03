import Modal from './Modal.jsx';
import { formatTime, DIFFICULTY } from '../lib/sudoku.js';

export default function WinModal({ open, onClose, onNewGame, elapsed, mistakes, score, difficulty }) {
    return (
        <Modal open={open} onClose={onClose}>
            <div className="win-card">
                <div className="win-emoji">🎉</div>
                <div className="win-title">Puzzle Solved!</div>
                <div className="muted" style={{ fontSize: 14 }}>{DIFFICULTY[difficulty]?.label} difficulty</div>
                <div className="win-stats">
                    <div className="win-stat"><div className="v">{formatTime(elapsed)}</div><div className="l">Time</div></div>
                    <div className="win-stat"><div className="v">{mistakes}</div><div className="l">Mistakes</div></div>
                    <div className="win-stat"><div className="v">{score}</div><div className="l">Score</div></div>
                </div>
                <div className="primary-row">
                    <button className="btn btn-secondary" onClick={onClose}>Close</button>
                    <button className="btn btn-primary" onClick={onNewGame}>New Puzzle</button>
                </div>
            </div>
        </Modal>
    );
}
