'use strict';

const STORAGE_KEYS = {

    TRANSACTIONS: 'aurelis_transactions',
    SETTINGS:     'aurelis_settings',
    USERS:        'aurelis_users',

    CURRENT_USER: 'currentUser',
    LEGACY_IMPORT_DONE: 'aurelis_legacy_import_done'
};

const DEFAULT_SETTINGS = {
    zScoreThreshold: 3.0
};

let cachedTransactions = [];
let cachedSettings = { ...DEFAULT_SETTINGS };

const sortNewestFirst = (transactions) => {
    return transactions.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
};

const StorageModule = {

    getCurrentUser: function() {
        if (!window.ApiClient.getToken()) return null;

        const data = localStorage.getItem('currentUser') || localStorage.getItem('aurelis_current_user');
        if (!data) return null;
        try {
            const parsed = JSON.parse(data);
            return (parsed && typeof parsed === 'object' && parsed.email) ? parsed : null;
        } catch (e) {
            this.clearSession();
            return null;
        }
    },

    setCurrentUser: function(user) {
        if (!user) {
            this.clearSession();
            return;
        }
        const payload = { id: user.id, name: user.name, email: user.email };

        localStorage.setItem('currentUser', JSON.stringify(payload));
        localStorage.setItem('aurelis_current_user', JSON.stringify(payload));
    },

    clearSession: function() {
        window.ApiClient.setToken(null);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('aurelis_current_user');
        cachedTransactions = [];
        cachedSettings = { ...DEFAULT_SETTINGS };
    },

    startSession: function(sessionData) {
        window.ApiClient.setToken(sessionData.token);
        this.setCurrentUser(sessionData.user);
        return sessionData.user;
    },

    login: async function(email, password) {
        const response = await window.ApiClient.request('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        return this.startSession(response.data);
    },

    register: async function(name, email, password) {
        const response = await window.ApiClient.request('/auth/register', {
            method: 'POST',
            body: { name, email, password }
        });
        return this.startSession(response.data);
    },

    demoLogin: async function() {
        const response = await window.ApiClient.request('/auth/demo', { method: 'POST' });
        return this.startSession(response.data);
    },

    authorizedRequest: async function(path, options) {
        try {
            return await window.ApiClient.request(path, options);
        } catch (error) {
            if (error.status === 401) {
                this.clearSession();
                window.location.replace('login.html');
            }
            throw error;
        }
    },

    loadUserData: async function() {
        const [meResponse, transactionsResponse, settingsResponse] = await Promise.all([
            this.authorizedRequest('/auth/me'),
            this.authorizedRequest('/transactions'),
            this.authorizedRequest('/settings')
        ]);

        this.setCurrentUser(meResponse.data.user);
        cachedTransactions = transactionsResponse.data;
        cachedSettings = { ...DEFAULT_SETTINGS, ...settingsResponse.data };
        return meResponse.data.user;
    },

    getAllTransactions: function() {
        return cachedTransactions.slice();
    },

    getTransactionsForUser: function(userId) {
        return this.getAllTransactions();
    },

    getTransactionById: function(txId) {
        return cachedTransactions.find(tx => tx.id === txId) || null;
    },

    addTransactionForUser: async function(transaction) {
        const response = await this.authorizedRequest('/transactions', {
            method: 'POST',
            body: transaction
        });
        cachedTransactions = sortNewestFirst([response.data, ...cachedTransactions]);
        return response.data;
    },

    updateTransaction: async function(updatedTx) {
        const { id, userId, timestamp, ...fields } = updatedTx;
        const response = await this.authorizedRequest(`/transactions/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: fields
        });
        cachedTransactions = sortNewestFirst(cachedTransactions.map(tx => tx.id === id ? response.data : tx));
        return response.data;
    },

    deleteTransaction: async function(txId) {
        await this.authorizedRequest(`/transactions/${encodeURIComponent(txId)}`, { method: 'DELETE' });
        cachedTransactions = cachedTransactions.filter(tx => tx.id !== txId);
    },

    clearUserTransactions: async function(userId) {
        await this.authorizedRequest('/transactions', { method: 'DELETE' });
        cachedTransactions = [];
    },

    importTransactions: async function(transactions, source = 'csv') {
        const response = await this.authorizedRequest('/transactions/import', {
            method: 'POST',
            body: { transactions, source }
        });
        const summary = response.data;
        cachedTransactions = sortNewestFirst([...summary.transactions, ...cachedTransactions]);
        return summary;
    },

    loadDemoData: async function() {
        await this.authorizedRequest('/transactions/demo', { method: 'POST' });
        const response = await this.authorizedRequest('/transactions');
        cachedTransactions = response.data;
        return cachedTransactions;
    },

    getSettings: function() {
        return { ...cachedSettings };
    },

    saveSettings: async function(settings) {
        const response = await this.authorizedRequest('/settings', {
            method: 'PUT',
            body: { zScoreThreshold: settings.zScoreThreshold }
        });
        cachedSettings = { ...DEFAULT_SETTINGS, ...response.data };
        return this.getSettings();
    },

    updateSetting: async function(key, value) {
        return this.saveSettings({ ...cachedSettings, [key]: value });
    },

    findLegacyTransactions: function(email) {
        const doneFor = (localStorage.getItem(STORAGE_KEYS.LEGACY_IMPORT_DONE) || '').split(',');
        if (!email || doneFor.includes(email)) return [];
        return this.readLegacyTransactions(email);
    },

    readLegacyTransactions: function(email) {
        try {
            const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
            return Array.isArray(all) ? all.filter(tx => tx && tx.userId === email) : [];
        } catch (e) {
            console.warn('Old browser transactions could not be read:', e);
            return [];
        }
    },

    importLegacyTransactions: async function(email) {
        const rows = this.readLegacyTransactions(email).map(tx => ({

            importRef: tx.id ? `legacy:${tx.id}` : undefined,
            amount: tx.amount,
            category: tx.category,
            merchant: tx.merchant,
            description: tx.description,
            date: tx.date || (tx.timestamp ? new Date(tx.timestamp).toISOString().split('T')[0] : undefined),
            paymentMethod: tx.paymentMethod,
            recurring: typeof tx.recurring === 'boolean' ? tx.recurring : undefined,
            notes: tx.notes
        }));

        const summary = await this.importTransactions(rows, 'legacy');
        this.markLegacyImportDone(email);
        return summary;
    },

    markLegacyImportDone: function(email) {
        const doneFor = (localStorage.getItem(STORAGE_KEYS.LEGACY_IMPORT_DONE) || '').split(',').filter(Boolean);
        if (!doneFor.includes(email)) doneFor.push(email);
        localStorage.setItem(STORAGE_KEYS.LEGACY_IMPORT_DONE, doneFor.join(','));
    },

    getTransactions: function() {
        return this.getAllTransactions();
    },

    isFirstLaunch: function() {
        return cachedTransactions.length === 0;
    }
};

window.StorageModule = StorageModule;
window.STORAGE_KEYS = STORAGE_KEYS;
