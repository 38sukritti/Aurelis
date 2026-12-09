import { useMemo, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, formatCurrency, getTransactionDateStr } from '../utils/format';

export default function TransactionsPage() {
    const {
        transactions,
        analysis,
        openAddModal,
        openEditModal,
        deleteTransaction,
        setImportModalOpen,
        exportTransactionsCsv,
        downloadSampleCsv
    } = useWorkspace();
    const { showToast } = useToast();

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const decorated = analysis.decoratedTransactions;

    const categoryOptions = useMemo(() => {
        const merged = new Set(CATEGORIES);
        transactions.forEach((tx) => {
            if (tx.category) merged.add(tx.category);
        });
        return [...merged];
    }, [transactions]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return decorated.filter((tx) => {
            if (q) {
                const mMatch = (tx.merchant || '').toLowerCase().includes(q);
                const cMatch = (tx.category || '').toLowerCase().includes(q);
                const nMatch = (tx.notes || tx.description || '').toLowerCase().includes(q);
                if (!mMatch && !cMatch && !nMatch) return false;
            }
            if (categoryFilter !== 'ALL' && tx.category !== categoryFilter) return false;
            if (typeFilter === 'RECURRING' && !tx.recurring) return false;
            if (typeFilter === 'ONETIME' && tx.recurring) return false;
            if (statusFilter === 'ANOMALY' && !tx.isAnomaly) return false;
            if (statusFilter === 'NORMAL' && tx.isAnomaly) return false;
            return true;
        });
    }, [decorated, search, categoryFilter, typeFilter, statusFilter]);

    const totalAllSpend = transactions.reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);
    const totalFilteredSpend = filtered.reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);
    const anomalyCount = decorated.filter((t) => t.isAnomaly).length;
    const recurringCount = transactions.filter((t) => t.recurring).length;
    const hasActiveFilters =
        Boolean(search.trim()) ||
        categoryFilter !== 'ALL' ||
        typeFilter !== 'ALL' ||
        statusFilter !== 'ALL';

    const clearFilters = () => {
        setSearch('');
        setCategoryFilter('ALL');
        setTypeFilter('ALL');
        setStatusFilter('ALL');
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this transaction? This will automatically update your statistical baselines.'
        );
        if (!confirmed) return;
        try {
            await deleteTransaction(id);
        } catch (error) {
            showToast(`Could not delete transaction: ${error.message}`, 'error');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.25rem' }}>Transactions Management</h1>
                    <p className="subtitle" style={{ marginBottom: 0 }}>
                        Full CRUD workspace: Add, review, edit, and audit historical transactions with baseline tracking.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn" onClick={downloadSampleCsv} title="Download standard CSV format">
                        Sample CSV
                    </button>
                    <button type="button" className="btn" onClick={exportTransactionsCsv} title="Export your data to CSV">
                        Export CSV
                    </button>
                    <button type="button" className="btn" onClick={() => setImportModalOpen(true)}>
                        Import CSV
                    </button>
                    <button type="button" className="btn btn-primary" onClick={openAddModal}>
                        + Add Transaction
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        Total Transactions
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.25rem' }}>
                        {transactions.length}{' '}
                        <small style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-secondary)' }}>
                            ({filtered.length} shown)
                        </small>
                    </div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        Total Spent
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.25rem', color: 'var(--accent-primary)' }}>
                        {formatCurrency(hasActiveFilters ? totalFilteredSpend : totalAllSpend)}
                    </div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        Recurring Expenses
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.25rem', color: '#a78bfa' }}>
                        {recurringCount}
                    </div>
                </div>
                <div className="card" style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        Anomalies Detected
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.25rem', color: 'var(--status-warning)' }}>
                        {anomalyCount}
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
                <div
                    className="filter-toolbar-grid"
                    style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'center' }}
                >
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search merchant, notes, category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select className="form-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                        <option value="ALL">All Categories</option>
                        {categoryOptions.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                        <option value="ALL">All Types</option>
                        <option value="RECURRING">Recurring Only</option>
                        <option value="ONETIME">One-time Only</option>
                    </select>
                    <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="ALL">All Statuses</option>
                        <option value="NORMAL">Normal Only</option>
                        <option value="ANOMALY">Anomalies Only</option>
                    </select>
                </div>
                {hasActiveFilters && (
                    <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        <span>Showing {filtered.length} of {transactions.length} transactions</span>
                        <button type="button" className="btn" style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }} onClick={clearFilters}>
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Merchant / Details</th>
                            <th>Category</th>
                            <th>Method</th>
                            <th>Type</th>
                            <th className="cell-amount">Amount</th>
                            <th>Baseline Status</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((tx) => (
                            <tr key={tx.id}>
                                <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                    {getTransactionDateStr(tx)}
                                </td>
                                <td>
                                    <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                        {tx.merchant || tx.description || 'Expense'}
                                    </div>
                                    {(tx.notes || (tx.description && tx.description !== tx.merchant)) && (
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                            {tx.notes || tx.description}
                                        </div>
                                    )}
                                </td>
                                <td>
                                    <span className="badge badge-outline">{tx.category || 'Other'}</span>
                                </td>
                                <td style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                                    {tx.paymentMethod || 'Credit Card'}
                                </td>
                                <td>
                                    {tx.recurring ? (
                                        <span
                                            className="badge"
                                            style={{
                                                background: 'rgba(139, 92, 246, 0.12)',
                                                color: '#a78bfa',
                                                border: '1px solid rgba(139, 92, 246, 0.25)'
                                            }}
                                        >
                                            Recurring
                                        </span>
                                    ) : (
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem' }}>One-time</span>
                                    )}
                                </td>
                                <td className="cell-amount" style={{ fontWeight: 600, fontFamily: 'monospace' }}>
                                    {formatCurrency(tx.amount)}
                                </td>
                                <td>
                                    {tx.isAnomaly ? (
                                        <span
                                            className="badge badge-warning"
                                            style={{
                                                background: 'rgba(245, 158, 11, 0.15)',
                                                color: '#f59e0b',
                                                border: '1px solid rgba(245, 158, 11, 0.3)'
                                            }}
                                        >
                                            {tx.severity} (+{Math.abs(tx.zScore || 0).toFixed(1)}σ)
                                        </span>
                                    ) : tx.insufficientData ? (
                                        <span className="badge" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>
                                            Learning
                                        </span>
                                    ) : (
                                        <span className="badge badge-normal">Normal</span>
                                    )}
                                </td>
                                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                    <button
                                        type="button"
                                        className="btn"
                                        style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem', marginRight: '0.35rem' }}
                                        onClick={() => openEditModal(tx)}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn"
                                        style={{
                                            padding: '0.25rem 0.55rem',
                                            fontSize: '0.75rem',
                                            color: 'var(--status-danger)',
                                            borderColor: 'rgba(239, 68, 68, 0.3)'
                                        }}
                                        onClick={() => handleDelete(tx.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-secondary)' }}>
                        <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                            No matching transactions found
                        </p>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginBottom: '1.5rem' }}>
                            Try clearing your filters or record a new transaction.
                        </p>
                        <button type="button" className="btn btn-primary" onClick={openAddModal}>
                            + Add New Transaction
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
