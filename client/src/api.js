const TOKEN_KEY = 'sudoku-token';

export const tokenStore = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (t) => localStorage.setItem(TOKEN_KEY, t),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const t = tokenStore.get();
        if (t) headers.Authorization = `Bearer ${t}`;
    }
    const res = await fetch(`/api${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = new Error(data.error || `HTTP ${res.status}`);
        err.status = res.status;
        throw err;
    }
    return data;
}

export const api = {
    register: (username, password) => request('/auth/register', { method: 'POST', body: { username, password }, auth: false }),
    login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password }, auth: false }),
    me: () => request('/auth/me'),
    saveSettings: (settings) => request('/me/settings', { method: 'PUT', body: settings }),
    saveGame: (game) => request('/me/game', { method: 'PUT', body: game }),
    clearGame: () => request('/me/game', { method: 'DELETE' }),
    recordWin: (difficulty, elapsed, score) => request('/me/stats/win', { method: 'POST', body: { difficulty, elapsed, score } }),
    recordPlayed: (difficulty) => request('/me/stats/played', { method: 'POST', body: { difficulty } }),
};
