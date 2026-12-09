import Settings, { MIN_THRESHOLD, MAX_THRESHOLD } from '../models/Settings.js';

function findOrCreateSettings(userId) {
    return Settings.findOneAndUpdate(
        { userId },
        { $setOnInsert: { userId } },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
}

export async function getSettings(req, res) {
    const settings = await findOrCreateSettings(req.user._id);
    res.json({ success: true, data: settings });
}

export async function updateSettings(req, res) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Settings payload must be a JSON object.'
        });
    }

    const rawThreshold = req.body.zScoreThreshold;
    const threshold = Number(rawThreshold);

    const isNumber = (typeof rawThreshold === 'number' || typeof rawThreshold === 'string')
        && String(rawThreshold).trim() !== ''
        && Number.isFinite(threshold);

    if (!isNumber || threshold < MIN_THRESHOLD || threshold > MAX_THRESHOLD) {
        return res.status(400).json({
            success: false,
            message: `zScoreThreshold must be a number between ${MIN_THRESHOLD} and ${MAX_THRESHOLD}.`
        });
    }

    const normalizedThreshold = Math.round(threshold * 10) / 10;
    const settings = await findOrCreateSettings(req.user._id);
    settings.zScoreThreshold = normalizedThreshold;
    await settings.save();

    res.json({ success: true, message: `Threshold updated to ${normalizedThreshold}σ.`, data: settings });
}
