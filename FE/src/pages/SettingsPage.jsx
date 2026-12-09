import { useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
    const {
        settings,
        updateThreshold,
        setImportModalOpen,
        exportTransactionsCsv,
        loadDemoData,
        clearAllTransactions
    } = useWorkspace();
    const { showToast } = useToast();
    const [busy, setBusy] = useState(false);

    const handleThresholdChange = async (e) => {
        const value = parseFloat(e.target.value);
        setBusy(true);
        try {
            await updateThreshold(value);
        } catch (error) {
            showToast(`Could not save setting: ${error.message}`, 'error');
        } finally {
            setBusy(false);
        }
    };

    const handleLoadDemo = async () => {
        const confirmed = window.confirm('Load sample transactions into your account for testing statistical anomaly detection?');
        if (!confirmed) return;
        setBusy(true);
        try {
            await loadDemoData();
        } catch (error) {
            showToast(`Could not load sample data: ${error.message}`, 'error');
        } finally {
            setBusy(false);
        }
    };

    const handleClearAll = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to clear all transactions for your account? This cannot be undone.'
        );
        if (!confirmed) return;
        setBusy(true);
        try {
            await clearAllTransactions();
        } catch (error) {
            showToast(`Could not clear transactions: ${error.message}`, 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Settings &amp; Data</h1>
                <p className="subtitle">Configure detection parameters and manage your data.</p>
            </div>

            <div className="two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>Detection Settings</h3>

                    <div className="form-group">
                        <label className="form-label" htmlFor="zScoreSelect">
                            Z-Score Threshold (σ)
                        </label>
                        <select
                            id="zScoreSelect"
                            className="form-select"
                            value={String(settings.zScoreThreshold || 3.0)}
                            onChange={handleThresholdChange}
                            disabled={busy}
                        >
                            <option value="2">2.0σ (Strict - Flags More Anomalies)</option>
                            <option value="2.5">2.5σ (Sensitive)</option>
                            <option value="3">3.0σ (Default - High Confidence)</option>
                            <option value="3.5">3.5σ (Lenient)</option>
                            <option value="4">4.0σ (Extreme Outliers Only)</option>
                        </select>
                        <p aria-live="polite" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                            Active threshold: <strong>{Number(settings.zScoreThreshold || 3.0).toFixed(1)}σ</strong> — |Z| &ge; threshold flags anomaly.
                        </p>
                    </div>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem', color: 'var(--status-success)' }}>Statistical Engine Info</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        AURELIS uses <strong>Z-Score Statistical Detection</strong> computed per category (mean + standard
                        deviation) over your saved transaction records.
                    </p>
                    <div style={{ marginTop: '1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                        Formula: Z = (Amount - Mean) / StandardDeviation
                    </div>
                </div>

                <div className="card" style={{ gridColumn: '1 / -1' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Data Management</h3>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <button type="button" className="btn" onClick={() => setImportModalOpen(true)} disabled={busy}>
                            Import CSV
                        </button>
                        <button type="button" className="btn" onClick={exportTransactionsCsv} disabled={busy}>
                            Export CSV
                        </button>
                        <button type="button" className="btn" onClick={handleLoadDemo} disabled={busy}>
                            Load Sample Demo Dataset
                        </button>
                        <button
                            type="button"
                            className="btn"
                            style={{ borderColor: 'var(--status-danger)', color: 'var(--status-danger)' }}
                            onClick={handleClearAll}
                            disabled={busy}
                        >
                            Clear All My Transactions
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
