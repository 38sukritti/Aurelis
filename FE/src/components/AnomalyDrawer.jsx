import { useEffect } from 'react';
import { formatCurrency } from '../utils/format';
import { useWorkspace } from '../context/WorkspaceContext';

export default function AnomalyDrawer() {
    const { inspectedAnomaly, setInspectedAnomaly } = useWorkspace();

    useEffect(() => {
        if (!inspectedAnomaly) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setInspectedAnomaly(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [inspectedAnomaly, setInspectedAnomaly]);

    if (!inspectedAnomaly) return null;

    const baseline = inspectedAnomaly.baseline || {
        mean: inspectedAnomaly.mean || 0,
        standardDeviation: inspectedAnomaly.stdDev || 1
    };
    const amt = inspectedAnomaly.transaction.amount;
    const mean = baseline.mean;
    const std = baseline.standardDeviation;
    const z = inspectedAnomaly.zScore;
    const severityLower = (inspectedAnomaly.severity || 'normal').toLowerCase();
    const severityClass =
        severityLower === 'critical'
            ? 'badge-critical'
            : severityLower === 'high'
                ? 'badge-high'
                : severityLower === 'moderate'
                    ? 'badge-moderate'
                    : 'badge-normal';
    const excessPercent =
        inspectedAnomaly.deviationPercent !== undefined
            ? inspectedAnomaly.deviationPercent
            : mean > 0
                ? ((amt - mean) / mean) * 100
                : 0;

    return (
        <div
            className="drawer-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setInspectedAnomaly(null);
            }}
        >
            <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="anomaly-drawer-title">
                <div className="drawer-header">
                    <h3 id="anomaly-drawer-title" className="drawer-title">Statistical Anomaly Inspector</h3>
                    <button
                        type="button"
                        className="close-btn"
                        onClick={() => setInspectedAnomaly(null)}
                        aria-label="Close drawer"
                    >
                        &times;
                    </button>
                </div>
                <div className="drawer-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                                Transaction Details
                            </div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                                {inspectedAnomaly.transaction.merchant || inspectedAnomaly.transaction.description || 'Expense'}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="badge badge-outline">{inspectedAnomaly.transaction.category}</span>
                                <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>{formatCurrency(amt)}</span>
                            </div>
                            <div style={{ marginTop: '1rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                                Date: {inspectedAnomaly.transaction.date || '—'}
                                <br />
                                Payment Method: {inspectedAnomaly.transaction.paymentMethod || 'Standard'}
                            </div>
                        </div>

                        <div>
                            <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Statistical Evidence Breakdown</h4>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                                <tbody>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.5rem 0', color: 'var(--text-secondary)' }}>Category Historical Mean (μ)</td>
                                        <td style={{ padding: '0.5rem 0', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(mean)}</td>
                                    </tr>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.5rem 0', color: 'var(--text-secondary)' }}>Standard Deviation (σ)</td>
                                        <td style={{ padding: '0.5rem 0', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(std)}</td>
                                    </tr>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.5rem 0', color: 'var(--text-secondary)' }}>Transaction Amount (x)</td>
                                        <td style={{ padding: '0.5rem 0', textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(amt)}</td>
                                    </tr>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '0.5rem 0', color: 'var(--text-secondary)' }}>Excess Spread</td>
                                        <td style={{ padding: '0.5rem 0', textAlign: 'right', fontFamily: 'monospace', color: 'var(--status-warning)' }}>
                                            {excessPercent >= 0 ? '+' : ''}{excessPercent.toFixed(0)}%
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style={{ padding: '0.5rem 0', color: 'var(--text-primary)', fontWeight: 600 }}>Calculated Z-Score</td>
                                        <td style={{ padding: '0.5rem 0', textAlign: 'right', color: 'var(--status-danger)', fontFamily: 'monospace', fontWeight: 600, fontSize: '1.125rem' }}>
                                            {z >= 0 ? '+' : ''}{z.toFixed(2)}σ
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '4px', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
                                Z = ({amt} - {mean.toFixed(0)}) / {std > 0 ? std.toFixed(0) : '0'} = {z.toFixed(2)}
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Severity Classification</span>
                                <span className={`badge ${severityClass}`} style={{ textTransform: 'uppercase' }}>
                                    {inspectedAnomaly.severity}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
