import { useMemo } from 'react';

function getValue(board, puzzle, r, c) {
    return board[r][c] || puzzle[r][c];
}

function computeConflicts(board, puzzle) {
    const set = new Set();
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            const v = getValue(board, puzzle, r, c);
            if (v === 0) continue;
            // Row
            for (let i = 0; i < 9; i++) {
                if (i === c) continue;
                if (getValue(board, puzzle, r, i) === v) { set.add(r * 9 + c); break; }
            }
            if (set.has(r * 9 + c)) continue;
            // Column
            for (let i = 0; i < 9; i++) {
                if (i === r) continue;
                if (getValue(board, puzzle, i, c) === v) { set.add(r * 9 + c); break; }
            }
            if (set.has(r * 9 + c)) continue;
            // Box
            const br = Math.floor(r / 3) * 3;
            const bc = Math.floor(c / 3) * 3;
            outer: for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (br + i === r && bc + j === c) continue;
                    if (getValue(board, puzzle, br + i, bc + j) === v) {
                        set.add(r * 9 + c);
                        break outer;
                    }
                }
            }
        }
    }
    return set;
}

function Cell({ r, c, value, given, isError, isSelected, isHighlight, isSameNum, notes, onClick, flash, winning }) {
    let cls = 'cell';
    if (c === 2 || c === 5) cls += ' br-thick';
    if (r === 2 || r === 5) cls += ' bb-thick';
    if (given) cls += ' given';
    else if (value) cls += ' user-input';
    if (isError) cls += ' error';
    if (isSelected) cls += ' selected';
    else if (isSameNum) cls += ' same-num';
    else if (isHighlight) cls += ' highlight';
    if (flash) cls += ' hint-flash';
    if (winning) cls += ' win-wave';
    const style = winning ? { animationDelay: `${(r + c) * 40}ms` } : undefined;
    return (
        <div className={cls} style={style} onClick={onClick} data-r={r} data-c={c}>
            {value
                ? value
                : (notes && notes.length > 0
                    ? <div className="notes">
                        {Array.from({ length: 9 }, (_, i) => (
                            <span key={i}>{notes.includes(i + 1) ? i + 1 : ''}</span>
                        ))}
                    </div>
                    : null)
            }
        </div>
    );
}

export default function Board({ puzzle, board, notes, selected, solution, autoCheck, highlightPeers, highlightSame, onSelect, hintFlashKey, paused, onResume, winning, popups = [] }) {
    const conflictSet = useMemo(() => computeConflicts(board, puzzle), [board, puzzle]);

    const peers = useMemo(() => {
        const set = new Set();
        if (!selected) return set;
        const { r, c } = selected;
        for (let i = 0; i < 9; i++) {
            set.add(r * 9 + i);
            set.add(i * 9 + c);
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                set.add((br + i) * 9 + (bc + j));
        return set;
    }, [selected]);

    const selectedVal = selected ? (board[selected.r][selected.c] || puzzle[selected.r][selected.c]) : 0;

    return (
        <div className="board-wrap">
            <div className={`grid-board${paused ? ' paused' : ''}`}>
                {Array.from({ length: 9 }, (_, r) =>
                    Array.from({ length: 9 }, (_, c) => {
                        const given = puzzle[r][c] !== 0;
                        const value = given ? puzzle[r][c] : board[r][c];
                        // Only flag a cell red when it ACTUALLY conflicts with a peer.
                        // A valid-but-non-solution placement is left alone.
                        const isError = autoCheck && !given && value !== 0 && conflictSet.has(r * 9 + c);
                        const isSelected = selected && selected.r === r && selected.c === c;
                        const isHighlight = highlightPeers && peers.has(r * 9 + c);
                        const cellVal = value;
                        const isSameNum = highlightSame && selectedVal !== 0 && cellVal === selectedVal && !isSelected;
                        const flash = hintFlashKey === `${r}-${c}`;
                        return (
                            <Cell
                                key={`${r}-${c}`}
                                r={r}
                                c={c}
                                value={value || 0}
                                given={given}
                                isError={isError}
                                isSelected={isSelected}
                                isHighlight={isHighlight}
                                isSameNum={isSameNum}
                                notes={!value ? notes[r][c] : null}
                                onClick={() => onSelect(r, c)}
                                flash={flash}
                                winning={winning}
                            />
                        );
                    })
                )}
            </div>
            {paused && (
                <div className="pause-overlay show">
                    <button onClick={onResume}>▶ Resume</button>
                </div>
            )}
            {popups.length > 0 && (
                <div className="popup-layer">
                    {popups.map((p) => (
                        <div
                            key={p.id}
                            className={`score-popup ${p.type}`}
                            style={{
                                left: `${((p.c + 0.5) / 9) * 100}%`,
                                top: `${((p.r + 0.5) / 9) * 100}%`,
                            }}
                        >
                            {p.text}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
