'use strict';

const DEPLOYED_API_URL = '';

const LOCAL_BACKEND_PORT = '5050';

const TOKEN_KEY = 'aurelis_token';

function resolveApiBaseUrl() {
    const isLocalPage = window.location.protocol === 'file:'
        || ['localhost', '127.0.0.1'].includes(window.location.hostname);

    if (isLocalPage) {

        return window.location.port === LOCAL_BACKEND_PORT
            ? '/api'
            : `http://localhost:${LOCAL_BACKEND_PORT}/api`;
    }

    return DEPLOYED_API_URL || '/api';
}

const API_BASE_URL = resolveApiBaseUrl();

class ApiError extends Error {
    constructor(message, status, details) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

const ApiClient = {
    API_BASE_URL,

    getToken: function() {
        return localStorage.getItem(TOKEN_KEY);
    },

    setToken: function(token) {
        if (token) {
            localStorage.setItem(TOKEN_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_KEY);
        }
    },

    request: async function(path, { method = 'GET', body } = {}) {
        const headers = { Accept: 'application/json' };
        const token = this.getToken();
        if (token) headers.Authorization = `Bearer ${token}`;
        if (body !== undefined) headers['Content-Type'] = 'application/json';

        let response;
        try {
            response = await fetch(`${API_BASE_URL}${path}`, {
                method,
                headers,
                body: body !== undefined ? JSON.stringify(body) : undefined
            });
        } catch (networkError) {
            throw new ApiError('Could not reach the AURELIS server. Check your connection and try again.', 0);
        }

        let data = null;
        try {
            data = await response.json();
        } catch (parseError) {
            data = null;
        }

        if (!response.ok) {
            const message = (data && data.message) || `Request failed (${response.status}).`;
            throw new ApiError(message, response.status, data && data.errors);
        }

        return data;
    }
};

window.ApiClient = ApiClient;
window.ApiError = ApiError;
