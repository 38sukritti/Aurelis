import { isDatabaseConnected } from '../config/db.js';

export function requireDatabase(req, res, next) {
    if (!isDatabaseConnected()) {
        return res.status(503).json({
            success: false,
            message: 'The database is currently unavailable. Please try again shortly.'
        });
    }
    next();
}
