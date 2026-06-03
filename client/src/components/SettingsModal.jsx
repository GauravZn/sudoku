import { useState } from 'react';
import Modal from './Modal.jsx';
import { THEMES } from '../lib/themes.js';

function Toggle({ on, onChange }) {
    return <div className={`toggle${on ? ' on' : ''}`} onClick={() => onChange(!on)} role="switch" aria-checked={on} />;
}

function Row({ label, desc, children }) {
    return (
        <div className="setting-row">
            <div>
                <div className="setting-label">{label}</div>
                {desc && <div className="setting-desc">{desc}</div>}
            </div>
            {children}
        </div>
    );
}

export default function SettingsModal({ open, onClose, settings, onChange, onResetData }) {
    const [tab, setTab] = useState('theme');
    const set = (k, v) => onChange({ ...settings, [k]: v });

    return (
        <Modal open={open} onClose={onClose} title="Settings">
            <div className="tab-row" role="tablist">
                <button className={`tab${tab === 'theme' ? ' active' : ''}`} onClick={() => setTab('theme')} role="tab">Theme</button>
                <button className={`tab${tab === 'game' ? ' active' : ''}`} onClick={() => setTab('game')} role="tab">Gameplay</button>
                <button className={`tab${tab === 'display' ? ' active' : ''}`} onClick={() => setTab('display')} role="tab">Display</button>
            </div>

            {tab === 'theme' && (
                <div className="tab-panel">
                    <div className="theme-grid">
                        {THEMES.map((t) => (
                            <div
                                key={t.id}
                                className={`theme-swatch${settings.theme === t.id ? ' active' : ''}`}
                                style={{ background: `linear-gradient(135deg, ${t.bg} 0%, ${t.bg} 55%, ${t.accent} 100%)` }}
                                onClick={() => set('theme', t.id)}
                                title={t.name}
                            >
                                <span className="check">✓</span>
                                <span className="name">{t.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'game' && (
                <div className="tab-panel">
                    <div className="settings-group">
                        <h3>Highlights</h3>
                        <Row label="Row, column & box" desc="Visual guidance for selected cell">
                            <Toggle on={settings.highlightPeers} onChange={(v) => set('highlightPeers', v)} />
                        </Row>
                        <Row label="Same number" desc="Show all cells with same digit">
                            <Toggle on={settings.highlightSame} onChange={(v) => set('highlightSame', v)} />
                        </Row>
                        <Row label="Auto-check mistakes" desc="Flag wrong moves immediately">
                            <Toggle on={settings.autoCheck} onChange={(v) => set('autoCheck', v)} />
                        </Row>
                        <Row label="Smart notes" desc="Clear notes when placing a number">
                            <Toggle on={settings.smartNotes} onChange={(v) => set('smartNotes', v)} />
                        </Row>
                    </div>
                    <div className="settings-group">
                        <h3>Rules</h3>
                        <Row label="Mistake limit" desc="Game over after this many mistakes">
                            <select
                                className="select-input"
                                value={settings.mistakeLimit}
                                onChange={(e) => set('mistakeLimit', parseInt(e.target.value, 10))}
                            >
                                <option value={0}>Unlimited</option>
                                <option value={3}>3</option>
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                            </select>
                        </Row>
                    </div>
                </div>
            )}

            {tab === 'display' && (
                <div className="tab-panel">
                    <div className="settings-group">
                        <h3>Feedback</h3>
                        <Row label="Timer" desc="Show elapsed time">
                            <Toggle on={settings.showTimer} onChange={(v) => set('showTimer', v)} />
                        </Row>
                        <Row label="Sound effects" desc="Subtle audio cues">
                            <Toggle on={settings.sound} onChange={(v) => set('sound', v)} />
                        </Row>
                        <Row label="Animations" desc="Cell pops, confetti, transitions">
                            <Toggle on={settings.animations} onChange={(v) => set('animations', v)} />
                        </Row>
                    </div>
                    <div className="settings-group">
                        <h3>Board</h3>
                        <Row label="Board size" desc="Scale the grid up or down">
                            <input
                                type="range"
                                className="slider"
                                min="0.7"
                                max="1.2"
                                step="0.05"
                                value={settings.cellSize > 2 ? 1.0 : settings.cellSize}
                                onChange={(e) => set('cellSize', parseFloat(e.target.value))}
                            />
                        </Row>
                    </div>
                </div>
            )}

            <div className="primary-row" style={{ marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={onResetData}>Reset all data</button>
                <button className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
        </Modal>
    );
}
