import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import {
    DIFFICULTY, generatePuzzle, deepCopy, emptyNotes,
    notesToSets, notesFromSets,
} from '../lib/sudoku.js';
import { applyTheme } from '../lib/themes.js';
import { playSound } from '../lib/audio.js';
import { launchConfetti } from '../lib/confetti.js';
import Header from '../components/Header.jsx';
import Board from '../components/Board.jsx';
import NumPad from '../components/NumPad.jsx';
import Controls from '../components/Controls.jsx';
import InfoBar from '../components/InfoBar.jsx';
import SettingsModal from '../components/SettingsModal.jsx';
import StatsModal from '../components/StatsModal.jsx';
import WinModal from '../components/WinModal.jsx';
import LoseModal from '../components/LoseModal.jsx';
import ShortcutsModal from '../components/ShortcutsModal.jsx';

const SAVE_DEBOUNCE_MS = 800;

export default function Game() {
    const { user, refresh, logout } = useAuth();
    const settings = user.settings;
    const stats = user.stats;

    const [game, setGame] = useState(null);
    const [selected, setSelected] = useState(null);
    const [notesMode, setNotesMode] = useState(false);
    const [paused, setPaused] = useState(false);
    const [historyStack, setHistoryStack] = useState([]);
    const [redoStack, setRedoStack] = useState([]);
    const [status, setStatus] = useState('Press 1-9 to play. Shift+1-9 for notes.');
    const [statusType, setStatusType] = useState('');
    const [hintFlashKey, setHintFlashKey] = useState(null);
    const [winOpen, setWinOpen] = useState(false);
    const [loseOpen, setLoseOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [statsOpen, setStatsOpen] = useState(false);
    const [shortcutsOpen, setShortcutsOpen] = useState(false);
    const [practiceMode, setPracticeMode] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();
    const [generating, setGenerating] = useState(false);
    const [winning, setWinning] = useState(false);
    const [popups, setPopups] = useState([]);
    const [combo, setCombo] = useState(0);
    const [pressedNum, setPressedNum] = useState(null);

    const gameRef = useRef(game);
    gameRef.current = game;
    const saveTimer = useRef(null);
    const popupIdRef = useRef(0);
    const pressedTimerRef = useRef(null);

    const addPopup = useCallback((text, type, r, c) => {
        const id = ++popupIdRef.current;
        setPopups((p) => [...p, { id, text, type, r, c }]);
        setTimeout(() => setPopups((p) => p.filter((x) => x.id !== id)), 1200);
    }, []);

    const flashPressed = useCallback((n) => {
        if (pressedTimerRef.current) clearTimeout(pressedTimerRef.current);
        setPressedNum(n);
        pressedTimerRef.current = setTimeout(() => setPressedNum(null), 180);
    }, []);

    // Apply theme + grid-fill scale + animations whenever settings change
    useEffect(() => {
        applyTheme(settings.theme);
        // Legacy: old values were absolute rem (2-5). Treat anything > 2 as 1.0 scale.
        const scale = settings.cellSize > 2 ? 1.0 : settings.cellSize;
        document.documentElement.style.setProperty('--grid-fill', String(scale));
        document.body.classList.toggle('reduce-motion', !settings.animations);
        try { localStorage.setItem('sudoku-last-theme', settings.theme); } catch (e) {}
    }, [settings.theme, settings.cellSize, settings.animations]);

    // Load saved game from server, or generate one (skipped if arriving with practice state)
    useEffect(() => {
        if (location.state?.practice) return;
        if (user.currentGame) {
            const g = user.currentGame;
            setGame({
                puzzle: g.puzzle,
                solution: g.solution,
                board: g.board,
                notes: g.notes.map((row) => row.map((arr) => Array.from(arr || []))),
                difficulty: g.difficulty,
                mistakes: g.mistakes || 0,
                hints: g.hints ?? DIFFICULTY[g.difficulty].hints,
                elapsed: g.elapsed || 0,
                score: g.score || 0,
                won: !!g.won,
            });
            setStatus('Resumed your game.');
        } else {
            startNewGame('medium');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Timer
    useEffect(() => {
        if (!game || game.won || paused) return;
        const id = setInterval(() => {
            setGame((g) => g ? { ...g, elapsed: g.elapsed + 1 } : g);
        }, 1000);
        return () => clearInterval(id);
    }, [game?.won, paused, game === null]);

    // Auto-pause on tab hidden
    useEffect(() => {
        const onVis = () => {
            if (document.hidden && game && !game.won && !paused) setPaused(true);
        };
        document.addEventListener('visibilitychange', onVis);
        return () => document.removeEventListener('visibilitychange', onVis);
    }, [game, paused]);

    // Debounced save game
    const scheduleSave = useCallback(() => {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => {
            const g = gameRef.current;
            if (!g) return;
            api.saveGame({
                puzzle: g.puzzle,
                solution: g.solution,
                board: g.board,
                notes: g.notes,
                difficulty: g.difficulty,
                mistakes: g.mistakes,
                hints: g.hints,
                elapsed: g.elapsed,
                score: g.score,
                won: g.won,
            }).catch(() => {});
        }, SAVE_DEBOUNCE_MS);
    }, []);

    useEffect(() => {
        if (game && !game.won) scheduleSave();
    }, [game?.board, game?.notes, game?.mistakes, game?.hints, game?.score, game?.elapsed, scheduleSave]);

    // Settings save
    const onSettingsChange = useCallback(async (next) => {
        try {
            await api.saveSettings(next);
            await refresh();
        } catch (e) {
            if (e.status === 401) logout();
        }
    }, [refresh, logout]);

    // -------------------- Game actions --------------------
    function snapshot(g) {
        return {
            board: deepCopy(g.board),
            notes: g.notes.map((r) => r.map((arr) => arr.slice())),
            mistakes: g.mistakes,
            score: g.score,
        };
    }

    function pushHistory(g) {
        // Any fresh move invalidates the redo stack.
        setRedoStack([]);
        setHistoryStack((s) => {
            const next = [...s, snapshot(g)];
            return next.length > 100 ? next.slice(-100) : next;
        });
    }

    function placementConflicts(board, puzzle, r, c, n) {
        for (let i = 0; i < 9; i++) {
            if (i !== c && (board[r][i] || puzzle[r][i]) === n) return true;
            if (i !== r && (board[i][c] || puzzle[i][c]) === n) return true;
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (br + i === r && bc + j === c) continue;
                if ((board[br + i][bc + j] || puzzle[br + i][bc + j]) === n) return true;
            }
        }
        return false;
    }

    function clearPeerNotes(notes, r, c, n) {
        const fresh = notes.map((row) => row.map((arr) => arr.slice()));
        for (let i = 0; i < 9; i++) {
            fresh[r][i] = fresh[r][i].filter((x) => x !== n);
            fresh[i][c] = fresh[i][c].filter((x) => x !== n);
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                fresh[br + i][bc + j] = fresh[br + i][bc + j].filter((x) => x !== n);
        return fresh;
    }

    const placeNumber = useCallback((n, forceNote = false) => {
        if (!selected || !game || paused || game.won) return;
        flashPressed(n);
        const { r, c } = selected;
        if (game.puzzle[r][c] !== 0) return;

        pushHistory(game);
        // Shift inverts the current mode: in normal mode Shift writes a note,
        // and in notes mode Shift writes the actual number.
        const isNote = forceNote ? !notesMode : notesMode;

        if (isNote) {
            if (game.board[r][c] !== 0) return;
            const fresh = game.notes.map((row) => row.map((arr) => arr.slice()));
            const cellNotes = fresh[r][c];
            const idx = cellNotes.indexOf(n);
            if (idx >= 0) cellNotes.splice(idx, 1);
            else cellNotes.push(n);
            setGame({ ...game, notes: fresh });
            playSound('note', settings.sound);
            return;
        }

        const board = deepCopy(game.board);
        let notes = game.notes;
        if (board[r][c] === n) {
            board[r][c] = 0;
            setGame({ ...game, board, notes });
            return;
        }
        board[r][c] = n;
        notes = notes.map((row) => row.map((arr) => arr.slice()));
        notes[r][c] = [];

        // A placement is "wrong" ONLY when it conflicts with another cell in the
        // same row, column, or 3x3 box. A non-conflicting but non-solution number
        // is silently accepted — the player will hit the contradiction later.
        if (placementConflicts(board, game.puzzle, r, c, n)) {
            playSound('error', settings.sound);
            setCombo(0);
            addPopup('−50', 'bad', r, c);
            const newMistakes = game.mistakes + 1;
            const limit = settings.mistakeLimit;
            if (limit > 0 && newMistakes >= limit) {
                setTimeout(() => setLoseOpen(true), 400);
            }
            setGame({ ...game, board, notes, mistakes: newMistakes });
            return;
        }

        playSound('place', settings.sound);
        if (settings.smartNotes) notes = clearPeerNotes(notes, r, c, n);

        // Only award points / combo when the placement actually matches the
        // unique solution. This avoids inflated scoring from "lucky guesses"
        // that don't immediately conflict but aren't the right answer.
        if (n === game.solution[r][c]) {
            const newCombo = combo + 1;
            let bonus = 0;
            if (newCombo >= 10) bonus = 25;
            else if (newCombo >= 5) bonus = 10;
            else if (newCombo >= 3) bonus = 5;
            const points = 10 + bonus;
            setCombo(newCombo);
            if (newCombo >= 3) addPopup(`+${points} 🔥${newCombo}`, 'combo', r, c);
            else addPopup(`+${points}`, 'good', r, c);
            const next = { ...game, board, notes, score: game.score + points };
            setGame(next);
            checkWin(next);
            return;
        }

        // Non-conflict, non-solution: place silently, no score, no popup.
        setGame({ ...game, board, notes });
    }, [selected, game, paused, notesMode, combo, settings.sound, settings.smartNotes, settings.mistakeLimit, flashPressed, addPopup]);

    const erase = useCallback(() => {
        if (!selected || !game || paused || game.won) return;
        const { r, c } = selected;
        if (game.puzzle[r][c] !== 0) return;
        pushHistory(game);
        const board = deepCopy(game.board);
        const notes = game.notes.map((row) => row.map((arr) => arr.slice()));
        board[r][c] = 0;
        notes[r][c] = [];
        setGame({ ...game, board, notes });
    }, [selected, game, paused]);

    const undo = useCallback(() => {
        if (historyStack.length === 0 || !game) return;
        const snap = historyStack[historyStack.length - 1];
        setHistoryStack((s) => s.slice(0, -1));
        setRedoStack((s) => [...s, snapshot(game)]);
        setGame({
            ...game,
            board: snap.board,
            notes: snap.notes,
            mistakes: snap.mistakes,
            score: snap.score,
        });
    }, [historyStack, game]);

    const redo = useCallback(() => {
        if (redoStack.length === 0 || !game) return;
        const snap = redoStack[redoStack.length - 1];
        setRedoStack((s) => s.slice(0, -1));
        setHistoryStack((s) => [...s, snapshot(game)]);
        setGame({
            ...game,
            board: snap.board,
            notes: snap.notes,
            mistakes: snap.mistakes,
            score: snap.score,
        });
    }, [redoStack, game]);

    const autoFillCandidates = useCallback(() => {
        if (!game || game.won || paused) return;
        pushHistory(game);
        const fresh = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (game.puzzle[r][c] !== 0 || game.board[r][c] !== 0) continue;
                for (let n = 1; n <= 9; n++) {
                    if (!placementConflicts(game.board, game.puzzle, r, c, n)) {
                        fresh[r][c].push(n);
                    }
                }
            }
        }
        setGame({ ...game, notes: fresh });
        setStatusMsg('Auto-pencil filled.', 'success');
    }, [game, paused]);

    const useHint = useCallback(() => {
        if (!game || paused || game.won) return;
        if (game.hints <= 0) { setStatusMsg('No hints remaining', 'error'); return; }
        let target = selected;
        if (!target || game.puzzle[target.r][target.c] !== 0 || game.board[target.r][target.c] === game.solution[target.r][target.c]) {
            const empties = [];
            for (let i = 0; i < 9; i++)
                for (let j = 0; j < 9; j++)
                    if (game.puzzle[i][j] === 0 && game.board[i][j] !== game.solution[i][j])
                        empties.push({ r: i, c: j });
            if (empties.length === 0) return;
            target = empties[Math.floor(Math.random() * empties.length)];
            setSelected(target);
        }
        pushHistory(game);
        const board = deepCopy(game.board);
        const notes = game.notes.map((row) => row.map((arr) => arr.slice()));
        board[target.r][target.c] = game.solution[target.r][target.c];
        notes[target.r][target.c] = [];
        const next = {
            ...game,
            board,
            notes,
            hints: game.hints - 1,
            score: Math.max(0, game.score - 5),
        };
        setGame(next);
        setCombo(0);
        addPopup('−5 hint', 'warn', target.r, target.c);
        playSound('hint', settings.sound);
        setHintFlashKey(`${target.r}-${target.c}`);
        setTimeout(() => setHintFlashKey(null), 1000);
        checkWin(next);
    }, [game, paused, selected, settings.sound, addPopup]);

    const checkMistakes = useCallback(() => {
        if (!game) return;
        let conflicts = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const v = game.board[r][c];
                if (v !== 0 && placementConflicts(game.board, game.puzzle, r, c, v)) conflicts++;
            }
        }
        setStatusMsg(
            conflicts === 0 ? 'Grid is valid — keep going!' : `${conflicts} conflict${conflicts > 1 ? 's' : ''} on the board`,
            conflicts === 0 ? 'success' : 'error'
        );
    }, [game]);

    const solveAll = useCallback(() => {
        if (!game) return;
        if (!confirm('Reveal the full solution? This counts as a loss.')) return;
        const next = { ...game, board: deepCopy(game.solution), notes: emptyNotes(), won: true };
        setGame(next);
        setStatusMsg('Solution revealed', 'success');
        api.clearGame().catch(() => {});
    }, [game]);

    function setStatusMsg(msg, type = '') {
        setStatus(msg);
        setStatusType(type);
    }

    function checkWin(g) {
        for (let r = 0; r < 9; r++)
            for (let c = 0; c < 9; c++)
                if (g.board[r][c] !== g.solution[r][c]) return false;
        // Won!
        const timeBonus = Math.max(0, 1000 - g.elapsed);
        const mistakePenalty = g.mistakes * 50;
        const finalScore = Math.max(0, g.score + timeBonus - mistakePenalty);
        const finalGame = { ...g, won: true, score: finalScore };
        setGame(finalGame);
        playSound('win', settings.sound);
        if (settings.animations) {
            setWinning(true);
            launchConfetti();
            setTimeout(() => setWinning(false), 1500);
        }
        api.recordWin(g.difficulty, g.elapsed, finalScore).then(refresh).catch(() => {});
        api.clearGame().catch(() => {});
        setTimeout(() => setWinOpen(true), 1400);
        return true;
    }

    const startNewGame = useCallback(async (difficulty) => {
        setGenerating(true);
        setStatusMsg('Generating puzzle…');
        await new Promise((res) => setTimeout(res, 30));
        const { puzzle, solution } = generatePuzzle(difficulty);
        const fresh = {
            puzzle,
            solution,
            board: deepCopy(puzzle),
            notes: emptyNotes(),
            difficulty,
            mistakes: 0,
            hints: DIFFICULTY[difficulty].hints,
            elapsed: 0,
            score: 0,
            won: false,
        };
        setGame(fresh);
        setSelected(null);
        setHistoryStack([]);
        setRedoStack([]);
        setPaused(false);
        setNotesMode(false);
        setWinOpen(false);
        setLoseOpen(false);
        setCombo(0);
        setPopups([]);
        setStatusMsg('New puzzle ready. Good luck!');
        api.recordPlayed(difficulty).then(refresh).catch(() => {});
        // immediate save
        if (saveTimer.current) clearTimeout(saveTimer.current);
        api.saveGame({
            puzzle, solution, board: fresh.board, notes: fresh.notes,
            difficulty, mistakes: 0, hints: fresh.hints, elapsed: 0, score: 0, won: false,
        }).catch(() => {});
        setGenerating(false);
    }, [refresh]);

    const startPractice = useCallback((info) => {
        setPracticeMode({
            title: info.title,
            tip: info.tip,
            difficulty: info.difficulty || 'easy',
            stepIndex: info.index,
        });
        startNewGame(info.difficulty || 'easy');
    }, [startNewGame]);

    // If we arrived via the Learn page with practice state, kick off practice.
    useEffect(() => {
        const practice = location.state?.practice;
        if (!practice) return;
        startPractice(practice);
        // Clear the navigation state so refresh / back-nav doesn't re-trigger.
        navigate('.', { replace: true, state: {} });
    }, [location.state, startPractice, navigate]);

    // -------------------- Keyboard --------------------
    useEffect(() => {
        const handler = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
            if (settingsOpen || statsOpen || winOpen || loseOpen || shortcutsOpen) return;

            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) redo(); else undo();
                return;
            }
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                redo();
                return;
            }

            if (paused && e.key !== ' ' && e.key !== 'Escape') return;

            const digitMatch = e.code && (e.code.match(/^(?:Digit|Numpad)([1-9])$/));
            if (digitMatch) {
                placeNumber(parseInt(digitMatch[1], 10), e.shiftKey);
                e.preventDefault();
                return;
            }
            if (e.key === 'Backspace' || e.key === 'Delete' || e.code === 'Digit0' || e.code === 'Numpad0') {
                erase(); e.preventDefault(); return;
            }
            if (e.key === 'n' || e.key === 'N') { setNotesMode((v) => !v); e.preventDefault(); return; }
            if (e.key === 'h' || e.key === 'H') { useHint(); e.preventDefault(); return; }
            if (e.key === ' ') {
                if (game && !game.won) setPaused((v) => !v);
                e.preventDefault(); return;
            }
            if (!selected) return;
            let { r, c } = selected;
            if (e.key === 'ArrowUp') r = Math.max(0, r - 1);
            else if (e.key === 'ArrowDown') r = Math.min(8, r + 1);
            else if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
            else if (e.key === 'ArrowRight') c = Math.min(8, c + 1);
            else return;
            setSelected({ r, c });
            e.preventDefault();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [placeNumber, erase, undo, redo, useHint, selected, paused, game, settingsOpen, statsOpen, winOpen, loseOpen, shortcutsOpen]);

    if (!game) {
        return <div className="loader">Loading puzzle…</div>;
    }

    // Progress: fraction of originally-empty cells now correctly filled
    let totalEmpty = 0;
    let correctFilled = 0;
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (game.puzzle[r][c] === 0) {
                totalEmpty++;
                if (game.board[r][c] === game.solution[r][c]) correctFilled++;
            }
        }
    }
    const progress = totalEmpty > 0 ? correctFilled / totalEmpty : 1;

    return (
        <div className="app">
            <Header
                onLearn={() => navigate('/learn')}
                onStats={() => setStatsOpen(true)}
                onSettings={() => setSettingsOpen(true)}
            />

            <div className="main">
                {practiceMode && (
                    <div className="practice-banner" role="status">
                        <div className="practice-info">
                            <div className="practice-meta">Practicing · {practiceMode.difficulty}</div>
                            <div className="practice-title">{practiceMode.title}</div>
                        </div>
                        <div className="practice-tip">{practiceMode.tip}</div>
                        <button
                            className="practice-new"
                            onClick={() => startNewGame(practiceMode.difficulty)}
                            title="Generate another puzzle for this technique"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"/></svg>
                            <span>New</span>
                        </button>
                        <button
                            className="practice-close"
                            onClick={() => setPracticeMode(null)}
                            aria-label="Exit practice mode"
                            title="Exit practice mode"
                        >×</button>
                    </div>
                )}
                <div className="board-card">
                    <InfoBar
                        difficulty={game.difficulty}
                        onDifficultyChange={(d) => startNewGame(d)}
                        elapsed={game.elapsed}
                        showTimer={settings.showTimer}
                        paused={paused}
                        onPauseToggle={() => !game.won && setPaused((v) => !v)}
                        mistakes={game.mistakes}
                        mistakeLimit={settings.mistakeLimit}
                        score={game.score}
                        combo={combo}
                        progress={progress}
                    />

                    <div className="board-row">
                        <Board
                            puzzle={game.puzzle}
                            board={game.board}
                            notes={game.notes}
                            solution={game.solution}
                            selected={selected}
                            autoCheck={settings.autoCheck}
                            highlightPeers={settings.highlightPeers}
                            highlightSame={settings.highlightSame}
                            onSelect={(r, c) => setSelected({ r, c })}
                            hintFlashKey={hintFlashKey}
                            paused={paused}
                            onResume={() => setPaused(false)}
                            winning={winning}
                            popups={popups}
                        />
                        <NumPad
                            puzzle={game.puzzle}
                            board={game.board}
                            onPlace={(n, shift) => placeNumber(n, shift)}
                            pressed={pressedNum}
                        />
                    </div>

                    <div className={`status ${statusType}`}>{generating ? 'Generating puzzle…' : status}</div>
                </div>

                <Controls
                    notesMode={notesMode}
                    onToggleNotes={() => setNotesMode((v) => !v)}
                    onUndo={undo}
                    onRedo={redo}
                    canRedo={redoStack.length > 0}
                    onErase={erase}
                    onHint={useHint}
                    hintsRemaining={game.hints}
                    onCheck={checkMistakes}
                    onSolve={solveAll}
                    onAutoNotes={autoFillCandidates}
                    onShortcuts={() => setShortcutsOpen(true)}
                    onNew={() => startNewGame(game.difficulty)}
                />
            </div>

            <SettingsModal
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                settings={settings}
                onChange={onSettingsChange}
                onResetData={async () => {
                    if (!confirm('Reset settings, stats and current game? This cannot be undone.')) return;
                    await api.clearGame().catch(() => {});
                    await api.saveSettings({
                        theme: 'light', highlightPeers: true, highlightSame: true,
                        autoCheck: true, smartNotes: true, sound: false, animations: true,
                        showTimer: true, mistakeLimit: 3, cellSize: 1.0,
                    }).catch(() => {});
                    await refresh();
                    startNewGame('medium');
                }}
            />
            <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} stats={stats} />
            <WinModal
                open={winOpen}
                onClose={() => setWinOpen(false)}
                onNewGame={() => { setWinOpen(false); startNewGame(game.difficulty); }}
                elapsed={game.elapsed}
                mistakes={game.mistakes}
                score={game.score}
                difficulty={game.difficulty}
            />
            <LoseModal
                open={loseOpen}
                onContinue={() => setLoseOpen(false)}
                onNewGame={() => { setLoseOpen(false); startNewGame(game.difficulty); }}
            />
            <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
        </div>
    );
}
