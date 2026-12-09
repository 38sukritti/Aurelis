import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
    apiRequest,
    clearStoredSession,
    getStoredUser,
    markLegacyImportDone,
    readLegacyTransactions,
    setStoredToken,
    setStoredUser
} from '../utils/api';
import { detectAnomalies } from '../utils/anomalyEngine';
import { buildTransactionsCsv, downloadCsvFile, SAMPLE_CSV_TEMPLATE } from '../utils/csv';
import { useToast } from './ToastContext';

const WorkspaceContext = createContext(null);

const DEFAULT_SETTINGS = {
    zScoreThreshold: 3.0
};

function sortNewestFirst(list) {
    return [...list].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

export function WorkspaceProvider({ children }) {
    const { showToast } = useToast();
    const [user, setUser] = useState(() => getStoredUser());
    const [transactions, setTransactions] = useState([]);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loadingData, setLoadingData] = useState(false);
    const [dataReady, setDataReady] = useState(false);

    const [txModalState, setTxModalState] = useState({ open: false, transaction: null });
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [inspectedAnomaly, setInspectedAnomaly] = useState(null);

    const logout = useCallback(() => {
        clearStoredSession();
        setUser(null);
        setTransactions([]);
        setSettings(DEFAULT_SETTINGS);
        setDataReady(false);
    }, []);

    const authorizedRequest = useCallback(
        async (path, options) => {
            try {
                return await apiRequest(path, options);
            } catch (error) {
                if (error.status === 401) {
                    logout();
                }
                throw error;
            }
        },
        [logout]
    );

    const saveSession = useCallback((sessionData) => {
        setStoredToken(sessionData.token);
        setStoredUser(sessionData.user);
        setUser(sessionData.user);
        setDataReady(false);
        return sessionData.user;
    }, []);

    const login = async (email, password) => {
        const res = await apiRequest('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        return saveSession(res.data);
    };

    const register = async (name, email, password) => {
        const res = await apiRequest('/auth/register', {
            method: 'POST',
            body: { name, email, password }
        });
        return saveSession(res.data);
    };

    const demoLogin = async () => {
        const res = await apiRequest('/auth/demo', { method: 'POST' });
        return saveSession(res.data);
    };

    const loadWorkspaceData = useCallback(async () => {
        if (!getStoredUser()) return;
        setLoadingData(true);
        try {
            const [meRes, txRes, settingsRes] = await Promise.all([
                authorizedRequest('/auth/me'),
                authorizedRequest('/transactions'),
                authorizedRequest('/settings')
            ]);
            const loadedUser = meRes.data.user;
            setStoredUser(loadedUser);
            setUser(loadedUser);
            setTransactions(txRes.data || []);
            setSettings({ ...DEFAULT_SETTINGS, ...(settingsRes.data || {}) });
            setDataReady(true);

            const email = loadedUser?.email;
            if (email && email !== 'demo@aurelis.io') {
                const legacyRows = readLegacyTransactions(email);
                if (legacyRows.length > 0) {
                    const accepted = window.confirm(
                        `We found ${legacyRows.length} transaction(s) saved in this browser by the previous version of AURELIS. Import them into your account?`
                    );
                    if (!accepted) {
                        markLegacyImportDone(email);
                    } else {
                        const rows = legacyRows.map((tx) => ({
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
                        const importRes = await authorizedRequest('/transactions/import', {
                            method: 'POST',
                            body: { transactions: rows, source: 'legacy' }
                        });
                        markLegacyImportDone(email);
                        const summary = importRes.data;
                        setTransactions((prev) => sortNewestFirst([...summary.transactions, ...prev]));
                        showToast(`Imported ${summary.importedCount} saved transaction(s).`, 'success');
                    }
                }
            }
        } catch (error) {
            if (error.status !== 401) {
                showToast(`${error.message} Your data could not be loaded.`, 'error');
            }
        } finally {
            setLoadingData(false);
        }
    }, [authorizedRequest, showToast]);

    useEffect(() => {
        if (user && !dataReady) {
            loadWorkspaceData();
        }
    }, [user, dataReady, loadWorkspaceData]);

    const addTransaction = async (payload) => {
        const res = await authorizedRequest('/transactions', {
            method: 'POST',
            body: payload
        });
        setTransactions((prev) => sortNewestFirst([res.data, ...prev]));
        showToast('Transaction recorded. Baselines recalculated!', 'success');
        return res.data;
    };

    const updateTransaction = async (id, fields) => {
        const res = await authorizedRequest(`/transactions/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: fields
        });
        setTransactions((prev) => sortNewestFirst(prev.map((tx) => (tx.id === id ? res.data : tx))));
        showToast('Transaction updated. Baselines recalculated!', 'success');
        return res.data;
    };

    const deleteTransaction = async (id) => {
        await authorizedRequest(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
        setTransactions((prev) => prev.filter((tx) => tx.id !== id));
        showToast('Transaction deleted successfully.', 'info');
    };

    const clearAllTransactions = async () => {
        await authorizedRequest('/transactions', { method: 'DELETE' });
        setTransactions([]);
        showToast('All your transactions have been cleared.', 'info');
    };

    const importTransactions = async (rows, source = 'csv') => {
        const res = await authorizedRequest('/transactions/import', {
            method: 'POST',
            body: { transactions: rows, source }
        });
        const summary = res.data;
        setTransactions((prev) => sortNewestFirst([...summary.transactions, ...prev]));
        return summary;
    };

    const loadDemoData = async () => {
        await authorizedRequest('/transactions/demo', { method: 'POST' });
        const res = await authorizedRequest('/transactions');
        setTransactions(res.data || []);
        showToast('Sample dataset loaded successfully!', 'success');
    };

    const updateThreshold = async (threshold) => {
        const res = await authorizedRequest('/settings', {
            method: 'PUT',
            body: { zScoreThreshold: threshold }
        });
        setSettings({ ...DEFAULT_SETTINGS, ...res.data });
        showToast(`Updated threshold to ${threshold}σ`, 'success');
    };

    const exportTransactionsCsv = () => {
        if (transactions.length === 0) {
            showToast('No transactions to export.', 'warning');
            return;
        }
        const csvContent = buildTransactionsCsv(transactions);
        const filename = `aurelis_transactions_${new Date().toISOString().split('T')[0]}.csv`;
        downloadCsvFile(csvContent, filename);
        showToast('CSV export downloaded successfully!', 'success');
    };

    const downloadSampleCsv = () => {
        downloadCsvFile(SAMPLE_CSV_TEMPLATE, 'aurelis_sample_template.csv');
        showToast('Sample CSV template downloaded!', 'success');
    };

    const analysis = useMemo(
        () => detectAnomalies(transactions, settings.zScoreThreshold),
        [transactions, settings.zScoreThreshold]
    );

    const openAddModal = () => setTxModalState({ open: true, transaction: null });
    const openEditModal = (transaction) => setTxModalState({ open: true, transaction });
    const closeTxModal = () => setTxModalState({ open: false, transaction: null });

    return (
        <WorkspaceContext.Provider
            value={{
                user,
                transactions,
                settings,
                analysis,
                loadingData,
                dataReady,
                login,
                register,
                demoLogin,
                logout,
                addTransaction,
                updateTransaction,
                deleteTransaction,
                clearAllTransactions,
                importTransactions,
                loadDemoData,
                updateThreshold,
                exportTransactionsCsv,
                downloadSampleCsv,
                txModalState,
                openAddModal,
                openEditModal,
                closeTxModal,
                importModalOpen,
                setImportModalOpen,
                inspectedAnomaly,
                setInspectedAnomaly
            }}
        >
            {children}
        </WorkspaceContext.Provider>
    );
}

export function useWorkspace() {
    const context = useContext(WorkspaceContext);
    if (!context) {
        throw new Error('useWorkspace must be used within WorkspaceProvider');
    }
    return context;
}
