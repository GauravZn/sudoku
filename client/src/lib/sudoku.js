export const DIFFICULTY = {
    easy:   { holes: 38, hints: 5, label: 'Easy' },
    medium: { holes: 48, hints: 3, label: 'Medium' },
    hard:   { holes: 54, hints: 2, label: 'Hard' },
    expert: { holes: 58, hints: 1, label: 'Expert' },
};

export const createEmpty = () => Array.from({ length: 9 }, () => new Array(9).fill(0));
export const deepCopy = (b) => b.map((row) => row.slice());

export function isValid(board, r, c, n) {
    for (let i = 0; i < 9; i++) {
        if (board[r][i] === n || board[i][c] === n) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
            if (board[br + i][bc + j] === n) return false;
    return true;
}

function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function fillBoard(board) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                for (const n of nums) {
                    if (isValid(board, r, c, n)) {
                        board[r][c] = n;
                        if (fillBoard(board)) return true;
                        board[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

let solutionCount = 0;
function countSolutions(board, limit) {
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === 0) {
                for (let n = 1; n <= 9; n++) {
                    if (isValid(board, r, c, n)) {
                        board[r][c] = n;
                        countSolutions(board, limit);
                        board[r][c] = 0;
                        if (solutionCount >= limit) return;
                    }
                }
                return;
            }
        }
    }
    solutionCount++;
}

function hasUniqueSolution(board) {
    solutionCount = 0;
    countSolutions(deepCopy(board), 2);
    return solutionCount === 1;
}

export function generatePuzzle(difficulty) {
    const solution = createEmpty();
    fillBoard(solution);

    const puzzle = deepCopy(solution);
    const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
    let removed = 0;
    const target = DIFFICULTY[difficulty].holes;

    // Every puzzle — Easy through Expert — is verified to have a unique
    // solution before it leaves the generator. Slower for the harder
    // difficulties, but guarantees no ambiguous puzzles ship to the user.
    for (const idx of order) {
        if (removed >= target) break;
        const r = Math.floor(idx / 9);
        const c = idx % 9;
        if (puzzle[r][c] === 0) continue;
        const backup = puzzle[r][c];
        puzzle[r][c] = 0;

        if (hasUniqueSolution(puzzle)) {
            removed++;
        } else {
            puzzle[r][c] = backup;
        }
    }
    return { puzzle, solution };
}

export function formatTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
}

export function emptyNotes() {
    return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));
}

export function notesToSets(notes) {
    return notes.map((row) => row.map((arr) => new Set(arr)));
}

export function notesFromSets(sets) {
    return sets.map((row) => row.map((s) => Array.from(s)));
}
