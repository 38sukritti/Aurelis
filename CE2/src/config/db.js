import mongoose from 'mongoose';

mongoose.set('bufferCommands', false);

export async function connectDatabase(uri) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

export async function disconnectDatabase() {
    await mongoose.disconnect();
}

export function isDatabaseConnected() {
    return mongoose.connection.readyState === 1;
}

export function getDatabaseStatus() {
    return {
        connected: mongoose.connection.readyState === 1,
        readyState: mongoose.connection.readyState,
        name: mongoose.connection.name || null
    };
}
