let ctx = null;

function getCtx() {
    if (!ctx) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
        catch (e) { return null; }
    }
    return ctx;
}

export function playSound(type, enabled) {
    if (!enabled) return;
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    if (type === 'win') {
        [523, 659, 784, 1047].forEach((f, i) => {
            const o = c.createOscillator();
            const g = c.createGain();
            o.connect(g); g.connect(c.destination);
            o.frequency.value = f;
            g.gain.setValueAtTime(0.1, t + i * 0.12);
            g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.2);
            o.start(t + i * 0.12);
            o.stop(t + i * 0.12 + 0.2);
        });
        return;
    }
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    const presets = {
        place: { f: 600, type: 'sine', dur: 0.1 },
        error: { f: 200, type: 'sawtooth', dur: 0.2 },
        hint:  { f: 800, type: 'sine', dur: 0.15 },
        note:  { f: 440, type: 'triangle', dur: 0.08 },
    };
    const p = presets[type] || presets.place;
    o.frequency.value = p.f;
    o.type = p.type;
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + p.dur);
    o.start();
    o.stop(t + p.dur);
}
