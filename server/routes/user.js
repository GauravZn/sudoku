import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const VALID_DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];

router.use(requireAuth);

router.put('/settings', async (req, res) => {
    const allowed = ['theme','highlightPeers','highlightSame','autoCheck','smartNotes','sound','animations','showTimer','mistakeLimit','cellSize'];
    for (const k of allowed) {
        if (k in req.body) req.user.settings[k] = req.body[k];
    }
    req.user.markModified('settings');
    await req.user.save();
    res.json({ settings: req.user.settings });
});

router.put('/game', async (req, res) => {
    const g = req.body || {};
    if (!g.puzzle || !g.solution || !g.board || !g.notes || !g.difficulty) {
        return res.status(400).json({ error: 'Incomplete game payload' });
    }
    req.user.currentGame = {
        puzzle: g.puzzle,
        solution: g.solution,
        board: g.board,
        notes: g.notes,
        difficulty: g.difficulty,
        mistakes: g.mistakes || 0,
        hints: g.hints || 0,
        elapsed: g.elapsed || 0,
        score: g.score || 0,
        won: !!g.won,
    };
    await req.user.save();
    res.json({ ok: true });
});

router.delete('/game', async (req, res) => {
    req.user.currentGame = null;
    await req.user.save();
    res.json({ ok: true });
});

router.post('/stats/win', async (req, res) => {
    const { difficulty, elapsed, score } = req.body || {};
    if (!VALID_DIFFICULTIES.includes(difficulty)) return res.status(400).json({ error: 'Bad difficulty' });
    const s = req.user.stats[difficulty];
    s.played += 1;
    s.won += 1;
    s.totalTime += Number(elapsed) || 0;
    if (!s.bestTime || elapsed < s.bestTime) s.bestTime = elapsed;
    if (score > s.bestScore) s.bestScore = score;
    req.user.stats[difficulty] = s;
    req.user.markModified('stats');
    await req.user.save();
    res.json({ stats: req.user.stats });
});

router.post('/stats/played', async (req, res) => {
    const { difficulty } = req.body || {};
    if (!VALID_DIFFICULTIES.includes(difficulty)) return res.status(400).json({ error: 'Bad difficulty' });
    req.user.stats[difficulty].played += 1;
    req.user.markModified('stats');
    await req.user.save();
    res.json({ stats: req.user.stats });
});

export default router;
