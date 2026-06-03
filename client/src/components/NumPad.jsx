import { useMemo } from 'react';

export default function NumPad({ puzzle, board, onPlace, pressed }) {
    const counts = useMemo(() => {
        const arr = new Array(10).fill(0);
        for (let r = 0; r < 9; r++)
            for (let c = 0; c < 9; c++) {
                const v = board[r][c] || puzzle[r][c];
                if (v) arr[v]++;
            }
        return arr;
    }, [puzzle, board]);

    return (
        <div className="num-pad">
            {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => {
                const done = counts[n] >= 9;
                const isPressed = pressed === n;
                return (
                    <button
                        key={n}
                        className={`num-btn${done ? ' disabled' : ''}${isPressed ? ' pressed' : ''}`}
                        onClick={(e) => onPlace(n, e.shiftKey)}
                        title="Shift+click for note"
                    >
                        {n}
                        <span className="count">{counts[n]}/9</span>
                    </button>
                );
            })}
        </div>
    );
}
