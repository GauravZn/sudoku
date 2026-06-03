import Modal from './Modal.jsx';

export default function LoseModal({ open, onContinue, onNewGame }) {
    return (
        <Modal open={open} onClose={onContinue}>
            <div className="win-card">
                <div className="win-emoji">💔</div>
                <div className="win-title">Game Over</div>
                <div className="muted" style={{ fontSize: 14 }}>Too many mistakes. Try again?</div>
                <div className="primary-row" style={{ marginTop: 20 }}>
                    <button className="btn btn-secondary" onClick={onContinue}>Continue Anyway</button>
                    <button className="btn btn-primary" onClick={onNewGame}>New Puzzle</button>
                </div>
            </div>
        </Modal>
    );
}
