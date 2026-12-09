import { Link } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, getTransactionDateStr } from '../utils/format';
import AnomalyGauge from '../components/AnomalyGauge';

export default function DashboardPage() {
    const {
        user,
        transactions,
        settings,
        analysis,
        loadingData,
        openAddModal,
        openEditModal,
        setImportModalOpen,
        loadDemoData
    } = useWorkspace();
    const { showToast } = useToast();

    const { anomalies, baselines, decoratedTransactions } = analysis;
    const totalTransactions = transactions.length;
    const anomalousCount = anomalies.length;
    const anomalyRate = totalTransactions > 0 ? (anomalousCount / totalTransactions) * 100 : 0;
    const userName = user?.name || 'User';

    let totalSpend = 0;
    const categoryTotals = {};
    transactions.forEach((tx) => {
        const cat = tx.category || 'Other';
        const amt = parseFloat(tx.amount) || 0;
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
        totalSpend += amt;
    });

    const avgTransaction = totalTransactions > 0 ? totalSpend / totalTransactions : 0;
    const activeBaselinesCount = Object.values(baselines).filter((b) => !b.insufficientData && b.count >= 3).length;
    const totalCategoriesCount = Object.keys(categoryTotals).length;

    const topCategories = Object.keys(categoryTotals)
        .map((cat) => ({
            category: cat,
            total: categoryTotals[cat],
            percent: totalSpend > 0 ? (categoryTotals[cat] / totalSpend) * 100 : 0
        }))
        .sort((a, b) => b.total - a.total);

    let statusBadgeText = 'ALL NORMAL';
    let statusBadgeBg = 'var(--status-success)';
    let statusBadgeColor = '#000';
    let statusMetricColor = 'var(--status-success)';

    const hasCritical = anomalies.some((a) => a.severity === 'Critical');
    const hasHigh = anomalies.some((a) => a.severity === 'High');
    if (hasCritical) {
        statusBadgeText = 'CRITICAL ANOMALIES';
        statusBadgeBg = 'var(--status-danger)';
        statusBadgeColor = '#fff';
        statusMetricColor = 'var(--status-danger)';
    } else if (hasHigh || anomalousCount > 0) {
        statusBadgeText = 'ATTENTION REQUIRED';
        statusBadgeBg = 'var(--status-warning)';
        statusBadgeColor = '#000';
        statusMetricColor = 'var(--status-warning)';
    }

    const recentTxs = decoratedTransactions.slice(0, 5);

    const handleLoadDemo = async () => {
        const confirmed = window.confirm('Load sample transactions into your account for testing statistical anomaly detection?');
        if (!confirmed) return;
        try {
            await loadDemoData();
        } catch (error) {
            showToast(`Could not load sample data: ${error.message}`, 'error');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        Executive Dashboard
                        <span
                            className="badge"
                            style={{
                                background: 'rgba(59, 130, 246, 0.12)',
                                color: 'var(--accent-primary)',
                                border: '1px solid rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            LIVE WORKSPACE
                        </span>
                    </h1>
                    <p className="subtitle" style={{ marginBottom: 0 }}>
                        Overview of your personal spending velocity, category baselines, and statistical outliers.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn" onClick={() => setImportModalOpen(true)}>
                        Import CSV
                    </button>
                    <button type="button" className="btn btn-primary" onClick={openAddModal}>
                        + Add Transaction
                    </button>
                </div>
            </div>

            {!loadingData && totalTransactions === 0 && (
                <div
                    className="card"
                    style={{
                        marginBottom: '2rem',
                        borderLeft: '4px solid var(--accent-primary)',
                        background: 'linear-gradient(to right, rgba(59, 130, 246, 0.08), transparent)'
                    }}
                >
                    <h3 style={{ marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                        Welcome to your new AURELIS Workspace, {userName}!
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                        Your workspace is completely clean. Record your first transaction or import a CSV file to begin
                        tracking and calculating your personalized statistical baseline.
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-primary" onClick={openAddModal}>
                            + Add Your First Transaction
                        </button>
                        <button type="button" className="btn" onClick={() => setImportModalOpen(true)}>
                            Import CSV Data
                        </button>
                        <button type="button" className="btn" onClick={handleLoadDemo}>
                            Load Sample Demo Dataset
                        </button>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Total Spending
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                        {formatCurrency(totalSpend)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {totalTransactions} total recorded transaction{totalTransactions === 1 ? '' : 's'}
                    </div>
                </div>

                <div
                    className="card"
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        borderLeft: `3px solid ${anomalousCount > 0 ? 'var(--status-warning)' : 'var(--status-success)'}`
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Anomalies Detected
                        </span>
                        <span
                            className="badge"
                            style={{ background: statusBadgeBg, color: statusBadgeColor, fontSize: '0.65rem', fontWeight: 700 }}
                        >
                            {statusBadgeText}
                        </span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 600, color: statusMetricColor, marginTop: '0.35rem' }}>
                        {anomalousCount}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {anomalyRate.toFixed(1)}% of spending flagged (&ge; {settings.zScoreThreshold || 3.0}σ)
                    </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Average Spend / Txn
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--accent-primary)', marginTop: '0.35rem' }}>
                        {formatCurrency(avgTransaction)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Across {totalCategoriesCount} spending categories
                    </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Baseline Status
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                        {activeBaselinesCount} / {Math.max(1, totalCategoriesCount)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        {activeBaselinesCount > 0 ? 'Active category models' : 'Learning your patterns (≥3 tx/cat)'}
                    </div>
                </div>
            </div>

            <div className="two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0 }}>Statistical Health Gauge</h3>
                        <Link to="/anomalies" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}>
                            View Anomalies &rarr;
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem 0' }}>
                        <AnomalyGauge ratePercent={anomalyRate} status={statusBadgeText} width={280} height={150} />
                        <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '-1.25rem', color: 'var(--text-primary)' }}>
                            {anomalyRate.toFixed(0)}%
                        </div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {anomalousCount} anomalous transactions out of {totalTransactions}
                        </div>
                    </div>
                    <div
                        style={{
                            borderTop: '1px solid var(--border-color)',
                            paddingTop: '0.75rem',
                            marginTop: '0.75rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.75rem',
                            color: 'var(--text-tertiary)'
                        }}
                    >
                        <span>
                            Threshold Sensitivity: <strong>{settings.zScoreThreshold || 3.0}σ</strong>
                        </span>
                        <Link to="/settings" style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}>
                            Adjust in Settings
                        </Link>
                    </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0 }}>Top Category Spending</h3>
                        <Link to="/analytics" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}>
                            Full Analytics &rarr;
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1, justifyContent: 'center' }}>
                        {topCategories.length > 0 ? (
                            topCategories.slice(0, 4).map((item) => (
                                <div key={item.category} className="horizontal-bar-container" style={{ marginBottom: 0 }}>
                                    <div className="horizontal-bar-label">
                                        <span style={{ fontWeight: 500 }}>{item.category}</span>
                                        <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                                            {formatCurrency(item.total)} ({item.percent.toFixed(0)}%)
                                        </span>
                                    </div>
                                    <div className="horizontal-bar-track">
                                        <div
                                            className="horizontal-bar-fill"
                                            style={{ width: `${item.percent.toFixed(1)}%`, backgroundColor: 'var(--accent-primary)' }}
                                        />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', textAlign: 'center', margin: '2rem 0' }}>
                                No spending recorded yet.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                        <h3 style={{ marginBottom: '0.2rem' }}>Recent Transactions</h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: 0 }}>
                            Your latest activity and real-time statistical baseline evaluation.
                        </p>
                    </div>
                    <Link to="/transactions" className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
                        View All Transactions ({totalTransactions}) &rarr;
                    </Link>
                </div>

                <div className="table-container">
                    <table aria-label="Recent transactions">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Merchant / Description</th>
                                <th>Category</th>
                                <th className="cell-amount">Amount</th>
                                <th>Baseline Status</th>
                                <th style={{ textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTxs.map((tx) => (
                                <tr key={tx.id}>
                                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                        {getTransactionDateStr(tx)}
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                            {tx.merchant || tx.description || 'Expense'}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge badge-outline">{tx.category || 'Other'}</span>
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
                                    <td style={{ textAlign: 'right' }}>
                                        <button
                                            type="button"
                                            className="btn"
                                            style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}
                                            onClick={() => openEditModal(tx)}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {recentTxs.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)' }}>
                            <p style={{ fontSize: '0.9375rem', marginBottom: '1rem' }}>No transactions recorded yet.</p>
                            <button type="button" className="btn btn-primary" onClick={openAddModal}>
                                + Add Your First Transaction
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
