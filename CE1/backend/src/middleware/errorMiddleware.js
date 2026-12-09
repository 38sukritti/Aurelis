const DATABASE_ERROR_NAMES = [
    'MongoNetworkError',
    'MongoNotConnectedError',
    'MongoServerSelectionError',
    'MongoTopologyClosedError'
];

export function notFound(req, res) {
    res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map((fieldError) => fieldError.message);
        return res.status(400).json({ success: false, message: errors[0], errors });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({ success: false, message: `Invalid value for ${error.path}.` });
    }

    if (error.code === 11000) {
        return res.status(409).json({ success: false, message: 'A record with the same unique value already exists.' });
    }

    if (DATABASE_ERROR_NAMES.includes(error.name)) {
        console.error('Database error:', error.message);
        return res.status(503).json({ success: false, message: 'The database is currently unavailable. Please try again shortly.' });
    }

    if (error.status >= 400 && error.status < 500 && error.expose) {
        const message = error.type === 'entity.parse.failed' ? 'Request body is not valid JSON.' : error.message;
        return res.status(error.status).json({ success: false, message });
    }

    console.error(error);

    const body = { success: false, message: 'Something went wrong on the server. Please try again.' };
    if (process.env.NODE_ENV === 'development') {
        body.details = error.message;
    }
    res.status(500).json(body);
}
