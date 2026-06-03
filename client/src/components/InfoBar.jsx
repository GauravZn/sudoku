import { formatTime, DIFFICULTY } from '../lib/sudoku.js';

export default function InfoBar({
    difficulty, onDifficultyChange,
    elapsed, showTimer, paused, onPauseToggle,
    mistakes, mistakeLimit, score,
    combo = 0, progress = 0,
}) {
    return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="info-bar">
                <div className="info-chip">
                    <span className="label">Difficulty</span>
                    <select
                        value={difficulty}
                        onChange={(e) => onDifficultyChange(e.target.value)}
                    >
                        {Object.entries(DIFFICULTY).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                        ))}
                    </select>
                </div>
                <div className="info-chip">
                    <span className="label">Time</span>
                    <span>{showTimer ? formatTime(elapsed) : '--:--'}</span>
                    <button
                        className="icon-btn"
                        style={{ width: 26, height: 26, border: 'none', background: 'transparent', boxShadow: 'none' }}
                        onClick={onPauseToggle}
                        aria-label={paused ? 'Resume' : 'Pause'}
                    >
                        {paused
                            ? <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><polygon points="5,3 19,12 5,21"/></svg>
                            : <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>}
                    </button>
                </div>
                <div className="info-chip">
                    <span className="label">Mistakes</span>
                    <span>{mistakes}/{mistakeLimit > 0 ? mistakeLimit : '∞'}</span>
                </div>
                <div className="info-chip">
                    <span className="label">Score</span>
                    <span>{score}</span>
                </div>
                {combo >= 3 && (
                    <div className="info-chip combo-chip">
                        <span className="combo-flame">🔥</span>
                        <span>{combo}× Combo</span>
                    </div>
                )}
            </div>
            <div className="progress-bar" title={`${Math.round(progress * 100)}% complete`}>
                <div
                    className={`progress-fill${progress >= 1 ? ' complete' : ''}`}
                    style={{ width: `${progress * 100}%` }}
                />
            </div>
        </div>
    );
}
