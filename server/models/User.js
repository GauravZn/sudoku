import mongoose from 'mongoose';

const DifficultyStatSchema = new mongoose.Schema({
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    bestTime: { type: Number, default: null },
    bestScore: { type: Number, default: 0 },
    totalTime: { type: Number, default: 0 },
}, { _id: false });

const SettingsSchema = new mongoose.Schema({
    theme: { type: String, default: 'light' },
    highlightPeers: { type: Boolean, default: true },
    highlightSame: { type: Boolean, default: true },
    autoCheck: { type: Boolean, default: true },
    smartNotes: { type: Boolean, default: true },
    sound: { type: Boolean, default: false },
    animations: { type: Boolean, default: true },
    showTimer: { type: Boolean, default: true },
    mistakeLimit: { type: Number, default: 3 },
    cellSize: { type: Number, default: 1.0 },
}, { _id: false });

const GameSaveSchema = new mongoose.Schema({
    puzzle: { type: [[Number]], required: true },
    solution: { type: [[Number]], required: true },
    board: { type: [[Number]], required: true },
    notes: { type: [[[Number]]], required: true },
    difficulty: { type: String, required: true },
    mistakes: { type: Number, default: 0 },
    hints: { type: Number, default: 0 },
    elapsed: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    won: { type: Boolean, default: false },
}, { _id: false });

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24 },
    passwordHash: { type: String, required: true },
    settings: { type: SettingsSchema, default: () => ({}) },
    stats: {
        easy: { type: DifficultyStatSchema, default: () => ({}) },
        medium: { type: DifficultyStatSchema, default: () => ({}) },
        hard: { type: DifficultyStatSchema, default: () => ({}) },
        expert: { type: DifficultyStatSchema, default: () => ({}) },
    },
    currentGame: { type: GameSaveSchema, default: null },
}, { timestamps: true });

UserSchema.methods.toPublicJSON = function () {
    return {
        id: this._id,
        username: this.username,
        settings: this.settings,
        stats: this.stats,
        currentGame: this.currentGame,
        createdAt: this.createdAt,
    };
};

export default mongoose.model('User', UserSchema);
