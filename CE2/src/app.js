import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { requireDatabase } from './middleware/databaseMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { getDatabaseStatus } from './config/db.js';

const FRONTEND_DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../FE/dist');
const LOCALHOST_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function getAllowedOrigins() {
    return (process.env.CLIENT_URL || '')
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean);
}

function isOriginAllowed(origin, req) {
    if (!origin) return true;
    if (new URL(origin).host === req.get('host')) return true;
    if (getAllowedOrigins().includes(origin)) return true;
    if (process.env.NODE_ENV !== 'production') {
        return origin === 'null' || LOCALHOST_ORIGIN.test(origin);
    }
    return false;
}

function corsOptions(req, callback) {
    const origin = req.get('origin');
    let allowed = false;

    try {
        allowed = isOriginAllowed(origin, req);
    } catch {
        allowed = false;
    }

    if (!allowed) {
        const error = new Error('This origin is not allowed to use the AURELIS API.');
        error.status = 403;
        error.expose = true;
        return callback(error);
    }

    callback(null, { origin: true });
}

function serveFrontendBuild(app) {
    if (!fs.existsSync(path.join(FRONTEND_DIST, 'index.html'))) {
        return false;
    }

    app.use(express.static(FRONTEND_DIST));
    app.get('/{*splat}', (req, res) => {
        res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    });
    return true;
}

export function createApp() {
    const app = express();

    app.disable('x-powered-by');
    app.set('trust proxy', 1);

    app.use(cors(corsOptions));
    app.use(express.json({ limit: '2mb' }));

    app.get('/api/health', (req, res) => {
        const dbStatus = getDatabaseStatus();
        res.status(dbStatus.connected ? 200 : 503).json({
            status: dbStatus.connected ? 'ok' : 'error',
            database: dbStatus.connected ? 'connected' : 'disconnected',
            databaseName: dbStatus.name,
            uptimeSeconds: Math.round(process.uptime())
        });
    });

    app.use('/api', requireDatabase);
    app.use('/api/auth', authRoutes);
    app.use('/api/transactions', transactionRoutes);
    app.use('/api/settings', settingsRoutes);
    app.use('/api', notFound);

    const servedFrontend = process.env.SERVE_FRONTEND !== 'false' && serveFrontendBuild(app);
    if (!servedFrontend) {
        app.get('/', (req, res) => {
            res.json({ success: true, name: 'AURELIS API', status: 'running' });
        });
    }

    app.use(errorHandler);

    return app;
}
