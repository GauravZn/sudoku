import Modal from './Modal.jsx';
import { DIFFICULTY, formatTime } from '../lib/sudoku.js';

export default function StatsModal({ open, onClose, stats }) {
    const totals = Object.values(stats || {}).reduce(
        (acc, s) => {
            acc.played += s?.played || 0;
            acc.won += s?.won || 0;
            acc.totalTime += s?.totalTime || 0;
            return acc;
        },
        { played: 0, won: 0, totalTime: 0 }
    );
    const winRate = totals.played > 0 ? Math.round((totals.won / totals.played) * 100) : 0;

    return (
        <Modal open={open} onClose={onClose} title="Statistics">
            <div className="stats-summary">
                <div className="stat-card hero">
                    <div className="stat-label">Total Wins</div>
                    <div className="stat-value">{totals.won}</div>
                </div>
                <div className="stat-card hero">
                    <div className="stat-label">Win Rate</div>
                    <div className="stat-value">{winRate}%</div>
                </div>
                <div className="stat-card hero">
                    <div className="stat-label">Time Played</div>
                    <div className="stat-value">{formatTime(totals.totalTime)}</div>
                </div>
            </div>

            {Object.entries(DIFFICULTY).map(([key, d]) => {
                const s = stats?.[key] || { played: 0, won: 0, bestTime: null, bestScore: 0, totalTime: 0 };
                const avg = s.won > 0 ? formatTime(Math.floor(s.totalTime / s.won)) : '—';
                const rate = s.played > 0 ? Math.round((s.won / s.played) * 100) : 0;
                return (
                    <div key={key}>
                        <h3 style={{ fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', margin: '20px 0 10px', letterSpacing: '.08em' }}>{d.label}</h3>
                        <div className="stat-grid">
                            <Stat label="Wins / Played" value={`${s.won} / ${s.played}`} />
                            <Stat label="Win Rate" value={s.played > 0 ? `${rate}%` : '—'} />
                            <Stat label="Best Time" value={s.bestTime ? formatTime(s.bestTime) : '—'} />
                            <Stat label="Avg Time" value={avg} />
                            <Stat label="Best Score" value={s.bestScore} />
                            <Stat label="Total Time" value={formatTime(s.totalTime)} />
                        </div>
                    </div>
                );
            })}

            <div className="primary-row" style={{ marginTop: 20 }}>
                <button className="btn btn-primary" onClick={onClose} data-autofocus>Close</button>
            </div>
        </Modal>
    );
}

function Stat({ label, value }) {
    return (
        <div className="stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
        </div>
    );
}
