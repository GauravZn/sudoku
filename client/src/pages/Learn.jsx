import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ============================================================
// Visual aid — a tiny 9x9 with marked cells
// ============================================================
function MiniGrid({ rows }) {
    return (
        <div className="mini-grid">
            {rows.flatMap((row, r) => row.map((cell, c) => {
                const cls = [
                    'mini-cell',
                    cell.mark || '',
                    c === 2 || c === 5 ? 'br' : '',
                    r === 2 || r === 5 ? 'bb' : '',
                ].filter(Boolean).join(' ');
                return (
                    <div key={`${r}-${c}`} className={cls}>
                        {cell.v
                            ? cell.v
                            : (cell.notes && cell.notes.length
                                ? <div className="mini-notes">
                                    {Array.from({ length: 9 }, (_, i) => (
                                        <span key={i}>{cell.notes.includes(i + 1) ? i + 1 : ''}</span>
                                    ))}
                                </div>
                                : '')}
                    </div>
                );
            }))}
        </div>
    );
}

const blank = () => Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => ({ v: 0 })));
function set(grid, r, c, props) { grid[r][c] = { ...grid[r][c], ...props }; return grid; }

function step1Grid() {
    const g = blank();
    const seed = [
        [5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
        [8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
        [0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9],
    ];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++)
        if (seed[r][c]) set(g, r, c, { v: seed[r][c], mark: 'given' });
    for (let i = 0; i < 9; i++) {
        if (g[4][i].v) set(g, 4, i, { mark: g[4][i].mark + ' unit' });
        else set(g, 4, i, { mark: 'unit' });
    }
    return g;
}

function step3Grid() {
    const g = blank();
    set(g, 1, 0, { v: 1, mark: 'given' });
    set(g, 1, 1, { v: 2, mark: 'given' });
    set(g, 1, 2, { v: 3, mark: 'given' });
    set(g, 1, 4, { v: 5, mark: 'given' });
    set(g, 1, 5, { v: 6, mark: 'given' });
    set(g, 1, 6, { v: 7, mark: 'given' });
    set(g, 1, 7, { v: 8, mark: 'given' });
    set(g, 1, 8, { v: 9, mark: 'given' });
    set(g, 1, 3, { mark: 'target', notes: [4] });
    return g;
}

function step4Grid() {
    const g = blank();
    set(g, 3, 0, { v: 7, mark: 'given' });
    set(g, 4, 1, { v: 7, mark: 'given' });
    set(g, 0, 0, { notes: [1, 5] });
    set(g, 0, 1, { notes: [2, 5] });
    set(g, 0, 2, { notes: [1, 5, 7], mark: 'target' });
    set(g, 1, 0, { notes: [2, 5] });
    set(g, 1, 1, { notes: [1, 5] });
    set(g, 1, 2, { notes: [1, 5] });
    set(g, 2, 0, { notes: [1, 2] });
    set(g, 2, 1, { notes: [2, 5] });
    set(g, 2, 2, { notes: [1, 5] });
    return g;
}

function step5Grid() {
    const g = blank();
    for (let c = 0; c < 9; c++) {
        if (c === 1) set(g, 4, c, { notes: [3, 8], mark: 'target' });
        else if (c === 5) set(g, 4, c, { notes: [3, 8], mark: 'target' });
        else if (c === 0) set(g, 4, c, { v: 9, mark: 'given' });
        else if (c === 8) set(g, 4, c, { v: 1, mark: 'given' });
        else set(g, 4, c, { notes: [2, 3, 4, 8], mark: 'unit' });
    }
    return g;
}

function step7Grid() {
    const g = blank();
    set(g, 0, 1, { notes: [4, 5], mark: 'target' });
    set(g, 0, 2, { notes: [4, 8], mark: 'target' });
    set(g, 0, 0, { notes: [1, 5] });
    set(g, 1, 0, { notes: [2, 6] });
    set(g, 1, 1, { notes: [2, 6] });
    set(g, 1, 2, { notes: [2, 6] });
    set(g, 2, 0, { notes: [3, 7] });
    set(g, 2, 1, { notes: [3, 7] });
    set(g, 2, 2, { notes: [3, 7] });
    for (let c = 3; c < 9; c++) set(g, 0, c, { mark: 'unit', notes: [4, 9] });
    return g;
}

function step8Grid() {
    const g = blank();
    set(g, 1, 1, { mark: 'target', notes: [6] });
    set(g, 1, 7, { mark: 'target', notes: [6] });
    set(g, 5, 1, { mark: 'target', notes: [6] });
    set(g, 5, 7, { mark: 'target', notes: [6] });
    for (let r = 0; r < 9; r++) {
        if (r === 1 || r === 5) continue;
        set(g, r, 1, { mark: 'unit', notes: [6] });
        set(g, r, 7, { mark: 'unit', notes: [6] });
    }
    return g;
}

// ============================================================
// 10-step curriculum
// ============================================================
const STEPS = [
    {
        title: 'The Rules',
        kicker: 'Fundamentals',
        difficulty: 'easy',
        tip: 'Fill every cell so each row, column, and 3×3 box contains 1–9 exactly once.',
        body: (
            <>
                <p>Sudoku is played on a <strong>9×9 grid</strong> divided into nine <strong>3×3 boxes</strong>. You start with some cells already filled — the <em>givens</em>. Your job is to fill every empty cell with a digit 1–9 so that:</p>
                <ul className="learn-list">
                    <li>Every <strong>row</strong> contains each digit 1–9 exactly once.</li>
                    <li>Every <strong>column</strong> contains each digit 1–9 exactly once.</li>
                    <li>Every <strong>3×3 box</strong> contains each digit 1–9 exactly once.</li>
                </ul>
                <p>A well-designed Sudoku has exactly one solution reachable through pure logic — no guessing required. Every puzzle in this app is verified unique before it loads.</p>
                <MiniGrid rows={step1Grid()} />
                <p className="learn-caption">Row 5 highlighted — it must end up containing 1 through 9 exactly once.</p>
            </>
        ),
    },
    {
        title: 'Scanning',
        kicker: 'Your first weapon',
        difficulty: 'easy',
        tip: 'Pick one digit at a time and find boxes where it can only legally go in one cell.',
        body: (
            <>
                <p>Before reaching for fancy tactics, scan the puzzle one digit at a time.</p>
                <p>Pick a digit — say <strong>5</strong> — and look at every 5 already on the board. Now ask: in this 3×3 box, where could the missing 5 possibly go? Often, the 5s in the surrounding rows and columns will <em>force</em> the answer into a single cell.</p>
                <p className="learn-tip">💡 <strong>Tip:</strong> Start with digits that appear most often as givens — they constrain the board the hardest.</p>
                <p>Scanning is how you find every technique in this guide. Don't skip it.</p>
            </>
        ),
    },
    {
        title: 'Naked Single',
        kicker: 'The easy win',
        difficulty: 'easy',
        tip: 'Open the More menu → Auto-pencil notes, then look for cells with only one candidate.',
        body: (
            <>
                <p>A <strong>naked single</strong> is a cell where exactly one digit is still possible. Every other digit (1–9) has already been ruled out by its row, column, or box.</p>
                <p>Use the <strong>Notes</strong> mode (or <kbd>Shift</kbd>+<kbd>1-9</kbd>) to track candidates. When a cell's candidate list collapses to a single number, you've found a naked single — place it immediately.</p>
                <MiniGrid rows={step3Grid()} />
                <p className="learn-caption">Row 2 already holds 1, 2, 3, 5, 6, 7, 8, 9. The remaining cell can only be a 4.</p>
            </>
        ),
    },
    {
        title: 'Hidden Single',
        kicker: 'Hiding in plain sight',
        difficulty: 'easy',
        tip: 'For each unit, ask: "Where can this digit go?" If only one cell qualifies, place it.',
        body: (
            <>
                <p>A <strong>hidden single</strong> is a digit that has only one legal home within a row, column, or box — even though the cell may visually look like it has multiple options.</p>
                <p>Scan each unit digit by digit: <em>"Where can a 7 go in this box? ... Only here."</em> Place it.</p>
                <MiniGrid rows={step4Grid()} />
                <p className="learn-caption">7s in column 0 and row 4 block every cell in the top-left box except one — the highlighted cell must be 7.</p>
            </>
        ),
    },
    {
        title: 'Naked Pair',
        kicker: 'Two cells, two candidates',
        difficulty: 'medium',
        tip: 'After Auto-pencil, scan for two cells in a unit sharing the same two candidates.',
        body: (
            <>
                <p>Two cells in the same row, column, or box that share <strong>exactly the same two candidates</strong> are a <strong>naked pair</strong>.</p>
                <p>Between them, those two cells will use up both digits. So you can <strong>eliminate</strong> those candidates from every other cell in that unit.</p>
                <MiniGrid rows={step5Grid()} />
                <p className="learn-caption">Two cells in row 5 are restricted to {'{3, 8}'}. Strike 3 and 8 from the other cells in row 5.</p>
            </>
        ),
    },
    {
        title: 'Hidden Pair',
        kicker: 'The mirror trick',
        difficulty: 'medium',
        tip: 'Find two digits that each have only the same two homes in a unit. Trim the rest.',
        body: (
            <>
                <p>Sometimes a unit will have two digits that are each only possible in the <strong>same two cells</strong>. That's a <strong>hidden pair</strong>.</p>
                <p>Even if those two cells have other candidates, you can remove them — the cells will hold the pair (in some order). This reveals new candidate sets.</p>
                <p className="learn-tip">🔍 Look for digit-pairs that <em>both</em> have only two slots, and check if those slots overlap.</p>
            </>
        ),
    },
    {
        title: 'Pointing Pair',
        kicker: 'Box ↔ line interactions',
        difficulty: 'medium',
        tip: 'When a digit in a box is confined to one row/column, eliminate it elsewhere in that line.',
        body: (
            <>
                <p>Also called <strong>Box-Line Reduction</strong>. If a digit's candidates within a 3×3 box are all confined to <strong>one row</strong> (or one column), then that digit cannot appear anywhere else in that row (or column) outside the box.</p>
                <MiniGrid rows={step7Grid()} />
                <p className="learn-caption">The digit 4 in the top-left box is confined to row 0. Therefore the 4 in row 0 lives inside this box — eliminate 4 from columns 3–8 of row 0.</p>
            </>
        ),
    },
    {
        title: 'X-Wing',
        kicker: 'Your first true pattern',
        difficulty: 'hard',
        tip: 'Find a digit limited to two cells across two rows, both in the same two columns.',
        body: (
            <>
                <p>Find a digit (say <strong>6</strong>) and look for two rows where it has exactly <strong>two candidate cells</strong> each — both pairs falling in the <strong>same two columns</strong>.</p>
                <p>The 6s in those rows must occupy the corners of a rectangle. So no other cell in either of those two columns can hold a 6. The trick works swapped — rows ↔ columns.</p>
                <MiniGrid rows={step8Grid()} />
                <p className="learn-caption">6s confined to columns 1 and 7 in rows 1 and 5 form an X-Wing. Eliminate 6 from every other cell in columns 1 and 7.</p>
            </>
        ),
    },
    {
        title: 'Swordfish',
        kicker: 'X-Wing\'s bigger sibling',
        difficulty: 'expert',
        tip: 'Three rows where a digit fits only in the same three columns — eliminate elsewhere.',
        body: (
            <>
                <p>A <strong>Swordfish</strong> extends the X-Wing pattern to three rows. Find three rows where a digit appears as a candidate in 2 or 3 cells, all confined to the <strong>same three columns</strong>.</p>
                <p>Just like X-Wing, the digit must occupy one cell per row and one per column across those three rows. Every other cell in those three columns can be cleaned of that digit.</p>
                <p className="learn-tip">🐟 Patterns named <strong>Jellyfish</strong> (4×4) and <strong>Squirmbag</strong> (5×5) just extend the idea. They're rarely needed for normal-grade puzzles.</p>
            </>
        ),
    },
    {
        title: 'Forcing Chains',
        kicker: 'Last resort',
        difficulty: 'expert',
        tip: 'Pick a 2-candidate cell, assume one value, follow the chain. Contradictions reveal truth.',
        body: (
            <>
                <p>When nothing else works, try a <strong>forcing chain</strong>. Pick a cell with two candidates, mentally assume one, and follow the chain of consequences. If it leads to a contradiction, the <em>other</em> candidate must be correct.</p>
                <p>A well-formed Sudoku can always be solved using Steps 1–9. If you find yourself guessing on every puzzle, your puzzle source is sloppy — or you've missed a pattern. Trust the logic.</p>
                <p className="learn-celebrate">🎉 You're now equipped with everything most expert Sudokus require. Practice, slow down, scan carefully. Speed comes naturally.</p>
            </>
        ),
    },
];

// ============================================================
// Page component
// ============================================================
export default function Learn() {
    const [step, setStep] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        // scroll to top of content when step changes
        const main = document.querySelector('.learn-content');
        if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
    }, [step]);

    useEffect(() => {
        const handler = (e) => {
            const tag = e.target.tagName;
            if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
            if (e.key === 'ArrowRight') { e.preventDefault(); setStep((s) => Math.min(STEPS.length - 1, s + 1)); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); setStep((s) => Math.max(0, s - 1)); }
            else if (e.key === 'Escape') { navigate('/play'); }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [navigate]);

    const current = STEPS[step];
    const isLast = step === STEPS.length - 1;

    function startPractice() {
        navigate('/play', {
            state: {
                practice: {
                    index: step,
                    title: current.title,
                    difficulty: current.difficulty,
                    tip: current.tip,
                },
            },
        });
    }

    return (
        <div className="learn-page">
            <header className="learn-page-header">
                <div className="brand">
                    <div className="brand-mark">S</div>
                    <div>
                        <h1>Learn Sudoku</h1>
                        <p>10 steps · basics to expert</p>
                    </div>
                </div>
                <button className="btn btn-secondary back-btn" onClick={() => navigate('/play')}>
                    ← Back to Game
                </button>
            </header>

            <div className="learn-page-body">
                <aside className="learn-sidebar">
                    <h2>Curriculum</h2>
                    <nav>
                        {STEPS.map((s, i) => (
                            <button
                                key={i}
                                className={`learn-step-link${i === step ? ' active' : ''}`}
                                onClick={() => setStep(i)}
                            >
                                <span className="step-num">{i + 1}</span>
                                <span className="step-name">{s.title}</span>
                                <span className="step-diff">{s.difficulty}</span>
                            </button>
                        ))}
                    </nav>
                </aside>

                <main className="learn-content">
                    <div className="learn-kicker">Step {step + 1} of {STEPS.length} · {current.kicker}</div>
                    <h2 className="learn-title">{current.title}</h2>
                    <div className="learn-body">{current.body}</div>
                    <div className="learn-nav">
                        <button
                            className="btn btn-secondary"
                            onClick={() => setStep((s) => Math.max(0, s - 1))}
                            disabled={step === 0}
                        >
                            ← Previous
                        </button>
                        <button className="btn btn-practice" onClick={startPractice}>
                            ▶ Try a puzzle ({current.difficulty})
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => (isLast ? navigate('/play') : setStep((s) => s + 1))}
                        >
                            {isLast ? 'Back to Game' : 'Next →'}
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
}
