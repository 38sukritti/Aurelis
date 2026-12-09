const TOKEN_KEY = 'aurelis_token';
const USER_KEY = 'currentUser';
const LEGACY_USER_KEY = 'aurelis_current_user';
const LEGACY_TX_KEY = 'aurelis_transactions';
const LEGACY_DONE_KEY = 'aurelis_legacy_import_done';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
    constructor(message, status, details) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

export function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_KEY);
    }
}

export function getStoredUser() {
    if (!getStoredToken()) return null;
    const raw = localStorage.getItem(USER_KEY) || localStorage.getItem(LEGACY_USER_KEY);
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' && parsed.email ? parsed : null;
    } catch {
        clearStoredSession();
        return null;
    }
}

export function setStoredUser(user) {
    if (!user) {
        clearStoredSession();
        return;
    }
    const payload = JSON.stringify({ id: user.id, name: user.name, email: user.email });
    localStorage.setItem(USER_KEY, payload);
    localStorage.setItem(LEGACY_USER_KEY, payload);
}

export function clearStoredSession() {
    setStoredToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LEGACY_USER_KEY);
}

/**
 * Sends a JSON API request to the CE2 backend, attaching the stored Bearer JWT if present.
 * Throws ApiError with HTTP status and optional field errors on network or non-2xx responses.
 */
export async function apiRequest(path, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' };
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new ApiError('Could not reach the AURELIS server. Check your connection and try again.', 0);
    }

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const message =
            data && typeof data.message === 'string' && data.message
                ? data.message
                : `Request failed (${response.status}).`;
        throw new ApiError(message, response.status, data && data.errors);
    }

    return data;
}

export function readLegacyTransactions(email) {
    if (!email) return [];
    const doneFor = (localStorage.getItem(LEGACY_DONE_KEY) || '').split(',');
    if (doneFor.includes(email)) return [];
    try {
        const all = JSON.parse(localStorage.getItem(LEGACY_TX_KEY) || '[]');
        return Array.isArray(all) ? all.filter((tx) => tx && tx.userId === email) : [];
    } catch {
        return [];
    }
}

export function markLegacyImportDone(email) {
    if (!email) return;
    const doneFor = (localStorage.getItem(LEGACY_DONE_KEY) || '').split(',').filter(Boolean);
    if (!doneFor.includes(email)) {
        doneFor.push(email);
    }
    localStorage.setItem(LEGACY_DONE_KEY, doneFor.join(','));
}
