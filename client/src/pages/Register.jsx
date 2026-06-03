import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    if (user) return <Navigate to="/play" replace />;

    async function onSubmit(e) {
        e.preventDefault();
        setErr('');
        if (password !== confirm) { setErr('Passwords do not match'); return; }
        setBusy(true);
        try {
            await register(username.trim(), password);
            navigate('/play');
        } catch (e) {
            setErr(e.message || 'Registration failed');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="brand-mark big">S</div>
                <h1>Create account</h1>
                <p className="muted">Track your stats across sessions</p>
                <form onSubmit={onSubmit} className="auth-form">
                    <label>
                        <span>Username</span>
                        <input
                            type="text"
                            autoFocus
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            minLength={3}
                            maxLength={24}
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
                            minLength={6}
                            required
                            autoComplete="new-password"
                        />
                    </label>
                    <label>
                        <span>Confirm password</span>
                        <input
                            type="password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            minLength={6}
                            required
                            autoComplete="new-password"
                        />
                    </label>
                    {err && <div className="auth-err">{err}</div>}
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? 'Creating…' : 'Create account'}
                    </button>
                </form>
                <div className="auth-foot">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
}
