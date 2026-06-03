export const THEMES = [
    { id: 'light',    name: 'Light',    bg: '#ffffff', accent: '#4f46e5' },
    { id: 'midnight', name: 'Midnight', bg: '#0f172a', accent: '#6366f1' },
    { id: 'neon',     name: 'Neon',     bg: '#1a0b2e', accent: '#ec4899' },
    { id: 'sunset',   name: 'Sunset',   bg: '#fed7aa', accent: '#ea580c' },
    { id: 'forest',   name: 'Forest',   bg: '#dcfce7', accent: '#16a34a' },
    { id: 'ocean',    name: 'Ocean',    bg: '#a5f3fc', accent: '#0891b2' },
    { id: 'lavender', name: 'Lavender', bg: '#e9d5ff', accent: '#9333ea' },
    { id: 'paper',    name: 'Paper',    bg: '#f5f1e8', accent: '#1c1917' },
    { id: 'terminal', name: 'Terminal', bg: '#000000', accent: '#22c55e' },
    { id: 'rose',     name: 'Rose',     bg: '#fecdd3', accent: '#e11d48' },
];

export function applyTheme(id) {
    document.documentElement.setAttribute('data-theme', id);
}
