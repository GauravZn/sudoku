import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    if (user) return <Navigate to="/play" replace />;

    async function onSubmit(e) {
        e.preventDefault();
        setErr('');
        setBusy(true);
        try {
            await login(username.trim(), password);
            navigate('/play');
        } catch (e) {
            setErr(e.message || 'Login failed');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="brand-mark big">S</div>
                <h1>Welcome back</h1>
                <p className="muted">Sign in to continue your puzzles</p>
                <form onSubmit={onSubmit} className="auth-form">
                    <label>
                        <span>Username</span>
                        <input
                            type="text"
                            autoFocus
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoComplete="username"
                        />
                    </label>
                    <label>
                        <span>Password</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </label>
                    {err && <div className="auth-err">{err}</div>}
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>
                <div className="auth-foot">
                    No account? <Link to="/register">Create one</Link>
                </div>
            </div>
        </div>
    );
}
