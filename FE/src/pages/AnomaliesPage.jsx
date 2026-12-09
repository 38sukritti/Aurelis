import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/format';

export default function AnomaliesPage() {
    const { analysis, setInspectedAnomaly } = useWorkspace();
    const { showToast } = useToast();
    const [severityFilter, setSeverityFilter] = useState('ALL');
    const [dismissedIds, setDismissedIds] = useState([]);

    const visibleAnomalies = useMemo(
        () => analysis.anomalies.filter((a) => !dismissedIds.includes(a.transaction.id)),
        [analysis.anomalies, dismissedIds]
    );

    const criticalCount = visibleAnomalies.filter((a) => (a.severity || '').toLowerCase() === 'critical').length;
    const highCount = visibleAnomalies.filter((a) => (a.severity || '').toLowerCase() === 'high').length;
    const moderateCount = visibleAnomalies.filter((a) => {
        const s = (a.severity || '').toLowerCase();
        return s === 'moderate' || s === 'medium' || s === 'low';
    }).length;

    const filteredAnomalies = useMemo(() => {
        return visibleAnomalies.filter((a) => {
            const s = (a.severity || '').toLowerCase();
            if (severityFilter === 'CRITICAL') return s === 'critical';
            if (severityFilter === 'HIGH') return s === 'high';
            if (severityFilter === 'MODERATE') return s === 'moderate' || s === 'medium' || s === 'low';
            return true;
        });
    }, [visibleAnomalies, severityFilter]);

    const getSeverityBadgeClass = (severity) => {
        const s = (severity || 'normal').toLowerCase();
        if (s === 'critical') return 'badge-critical';
        if (s === 'high') return 'badge-high';
        if (s === 'moderate' || s === 'medium') return 'badge-moderate';
        return 'badge-normal';
    };

    const handleDismiss = (txId) => {
        setDismissedIds((prev) => [...prev, txId]);
        showToast('Anomaly acknowledged', 'info');
    };

    const handleRestoreDismissed = () => {
        setDismissedIds([]);
        showToast('Dismissed anomalies restored', 'info');
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.25rem' }}>Anomaly Center</h1>
                    <p className="subtitle" style={{ marginBottom: 0 }}>
                        Statistical outlier inspection: Flagged charges deviating beyond your personal category threshold.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {dismissedIds.length > 0 && (
                        <button type="button" className="btn" onClick={handleRestoreDismissed}>
                            Restore Dismissed ({dismissedIds.length})
                        </button>
                    )}
                    <Link
                        to="/learning"
                        className="btn"
                        style={{ color: 'var(--accent-primary)', borderColor: 'rgba(59, 130, 246, 0.4)' }}
                    >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="23 7 16 12 23 17 23 7" />
                            <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                        </svg>
                        Anomaly Playbooks &amp; Videos &rarr;
                    </Link>
                </div>
            </div>

            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', marginRight: '0.25rem' }}>
                    Filter by Severity:
                </span>

                <button
                    type="button"
                    className="btn"
                    aria-pressed={severityFilter === 'ALL'}
                    style={{
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.75rem',
                        borderRadius: '9999px',
                        ...(severityFilter === 'ALL'
                            ? { background: 'var(--text-primary)', color: 'var(--bg-base)', fontWeight: 600 }
                            : {})
                    }}
                    onClick={() => setSeverityFilter('ALL')}
                >
                    All ({visibleAnomalies.length})
                </button>

                <button
                    type="button"
                    className="btn"
                    aria-pressed={severityFilter === 'CRITICAL'}
                    style={{
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.75rem',
                        borderRadius: '9999px',
                        ...(severityFilter === 'CRITICAL'
                            ? {
                                background: 'var(--status-danger)',
                                color: '#fff',
                                borderColor: 'var(--status-danger)',
                                fontWeight: 600
                            }
                            : { color: 'var(--status-danger)', borderColor: 'rgba(239, 68, 68, 0.4)' })
                    }}
                    onClick={() => setSeverityFilter('CRITICAL')}
                >
                    Critical ({criticalCount})
                </button>

                <button
                    type="button"
                    className="btn"
                    aria-pressed={severityFilter === 'HIGH'}
                    style={{
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.75rem',
                        borderRadius: '9999px',
                        ...(severityFilter === 'HIGH'
                            ? {
                                background: 'var(--status-warning)',
                                color: '#000',
                                borderColor: 'var(--status-warning)',
                                fontWeight: 600
                            }
                            : { color: 'var(--status-warning)', borderColor: 'rgba(245, 158, 11, 0.4)' })
                    }}
                    onClick={() => setSeverityFilter('HIGH')}
                >
                    High ({highCount})
                </button>

                <button
                    type="button"
                    className="btn"
                    aria-pressed={severityFilter === 'MODERATE'}
                    style={{
                        padding: '0.35rem 0.85rem',
                        fontSize: '0.75rem',
                        borderRadius: '9999px',
                        ...(severityFilter === 'MODERATE'
                            ? {
                                background: 'var(--accent-primary)',
                                color: '#fff',
                                borderColor: 'var(--accent-primary)',
                                fontWeight: 600
                            }
                            : { color: 'var(--accent-primary)', borderColor: 'rgba(59, 130, 246, 0.4)' })
                    }}
                    onClick={() => setSeverityFilter('MODERATE')}
                >
                    Moderate ({moderateCount})
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {filteredAnomalies.map((item) => {
                    const severityLower = (item.severity || '').toLowerCase();
                    const borderCol =
                        severityLower === 'critical'
                            ? 'var(--status-danger)'
                            : severityLower === 'high'
                                ? 'var(--status-warning)'
                                : 'var(--accent-primary)';
                    const mean = item.baseline ? item.baseline.mean : item.mean || 0;
                    const excessPct = item.deviationPercent
                        ? item.deviationPercent.toFixed(0)
                        : Math.round(((item.transaction.amount - (mean || 1)) / (mean || 1)) * 100);

                    return (
                        <div
                            key={item.transaction.id}
                            className="card"
                            style={{
                                borderTop: `3px solid ${borderCol}`,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between'
                            }}
                        >
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div>
                                        <h3 style={{ marginBottom: '0.25rem' }}>
                                            {item.transaction.merchant || item.transaction.description || 'Expense'}
                                        </h3>
                                        <span className="badge badge-outline">{item.transaction.category}</span>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'monospace' }}>
                                            {formatCurrency(item.transaction.amount)}
                                        </div>
                                        <div style={{ marginTop: '0.25rem' }}>
                                            <span className={`badge ${getSeverityBadgeClass(item.severity)}`}>
                                                {item.severity}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    style={{
                                        background: 'var(--bg-base)',
                                        padding: '0.75rem',
                                        borderRadius: '6px',
                                        border: '1px solid var(--border-color)',
                                        marginBottom: '1rem',
                                        fontSize: '0.8125rem'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Z-Score Deviation</span>
                                        <span style={{ color: borderCol, fontFamily: 'monospace', fontWeight: 700 }}>
                                            +{Math.abs(item.zScore || 0).toFixed(2)}σ
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Category Baseline (μ)</span>
                                        <span style={{ fontFamily: 'monospace' }}>{formatCurrency(mean)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Excess Spread</span>
                                        <span style={{ color: 'var(--status-warning)', fontWeight: 600 }}>+{excessPct}%</span>
                                    </div>
                                </div>

                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.4 }}>
                                    {item.reason || 'Deviates significantly from your personal historical mean.'}
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={() => setInspectedAnomaly(item)}
                                >
                                    Inspect
                                </button>
                                <button
                                    type="button"
                                    className="btn"
                                    style={{ flex: 1 }}
                                    onClick={() => handleDismiss(item.transaction.id)}
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    );
                })}

                {filteredAnomalies.length === 0 && (
                    <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 1rem' }}>
                        <h3 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            No {severityFilter === 'ALL' ? '' : severityFilter.toLowerCase()} anomalies found
                        </h3>
                        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                            {visibleAnomalies.length > 0
                                ? 'Try selecting a different filter above.'
                                : 'Your transactions are aligned with your historical baseline.'}
                        </p>
                        <button type="button" className="btn btn-primary" onClick={() => setSeverityFilter('ALL')}>
                            Show All Categories
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
