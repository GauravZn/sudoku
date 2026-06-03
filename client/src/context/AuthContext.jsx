import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, tokenStore } from '../api.js';
import { applyTheme } from '../lib/themes.js';

const AuthContext = createContext(null);

// Apply last-known theme synchronously so first paint isn't a flash of light
try {
    const lastTheme = localStorage.getItem('sudoku-last-theme');
    if (lastTheme) applyTheme(lastTheme);
} catch (e) {}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = tokenStore.get();
        if (!token) { setLoading(false); return; }
        api.me()
            .then((data) => setUser(data.user))
            .catch(() => tokenStore.clear())
            .finally(() => setLoading(false));
    }, []);

    const login = useCallback(async (username, password) => {
        const { token, user } = await api.login(username, password);
        tokenStore.set(token);
        setUser(user);
    }, []);

    const register = useCallback(async (username, password) => {
        const { token, user } = await api.register(username, password);
        tokenStore.set(token);
        setUser(user);
    }, []);

    const logout = useCallback(() => {
        tokenStore.clear();
        setUser(null);
    }, []);

    const refresh = useCallback(async () => {
        const { user } = await api.me();
        setUser(user);
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, refresh }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
