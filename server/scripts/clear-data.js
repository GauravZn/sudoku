import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

async function main() {
    await connectDB();
    const before = await User.countDocuments();
    const { deletedCount } = await User.deleteMany({});
    console.log(`Deleted ${deletedCount} user document(s) (was ${before}).`);
    await mongoose.disconnect();
    process.exit(0);
}

main().catch((err) => {
    console.error('Failed to clear data:', err);
    process.exit(1);
});
