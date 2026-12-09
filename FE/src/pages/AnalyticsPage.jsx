import { useMemo } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import { generateInsights } from '../utils/insights';
import { CATEGORY_COLORS, formatCurrency } from '../utils/format';
import DonutChart from '../components/DonutChart';

export default function AnalyticsPage() {
    const { transactions, analysis } = useWorkspace();
    const { baselines } = analysis;

    const insights = useMemo(
        () => generateInsights(transactions, baselines),
        [transactions, baselines]
    );

    const { sortedCats, categoryTotals, catColorMap, grandTotal } = useMemo(() => {
        const sorted = Object.keys(baselines).sort((a, b) => (baselines[b].total || 0) - (baselines[a].total || 0));
        const totals = {};
        const colors = {};
        let sum = 0;

        sorted.forEach((cat, idx) => {
            const catTotal = baselines[cat].total || 0;
            totals[cat] = catTotal;
            colors[cat] = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
            sum += catTotal;
        });

        return { sortedCats: sorted, categoryTotals: totals, catColorMap: colors, grandTotal: sum };
    }, [baselines]);

    const activeBaselineCount = sortedCats.filter((cat) => {
        const b = baselines[cat];
        return b && !b.insufficientData && b.count >= 3;
    }).length;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1>Spending Analytics</h1>
                <p className="subtitle">Understand how your category baselines and distributions behave over time.</p>
            </div>

            <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent-primary)' }}>
                <h3 style={{ marginBottom: '1rem' }}>Baseline Insights</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {insights.map((insight, index) => {
                        let color = 'var(--text-secondary)';
                        if (insight.type === 'critical') color = 'var(--status-danger)';
                        if (insight.type === 'warning') color = 'var(--status-warning)';
                        if (insight.type === 'success') color = 'var(--status-success)';

                        return (
                            <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                                <span style={{ color }}>•</span>
                                <span style={{ fontSize: '0.875rem' }}>{insight.text}</span>
                            </div>
                        );
                    })}
                    {insights.length === 0 && (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            Record more transactions to unlock deeper automated category insights.
                        </p>
                    )}
                </div>
            </div>

            <div className="two-col-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Category Distribution</h3>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <DonutChart data={categoryTotals} />
                    </div>
                </div>

                <div className="card">
                    <h3 style={{ marginBottom: '1.25rem' }}>Category Spending Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '300px', overflowY: 'auto', gap: '0.85rem', paddingRight: '0.35rem', paddingTop: '0.25rem' }}>
                        {sortedCats.length > 0 ? (
                            sortedCats.map((cat) => {
                                const b = baselines[cat];
                                const pct = grandTotal > 0 ? (b.total / grandTotal) * 100 : 0;
                                const barColor = catColorMap[cat];

                                return (
                                    <div key={cat} className="horizontal-bar-container" style={{ marginBottom: 0 }}>
                                        <div className="horizontal-bar-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                                                <span style={{ display: 'inline-block', width: '9px', height: '9px', borderRadius: '50%', backgroundColor: barColor, flexShrink: 0 }} />
                                                {cat}
                                            </span>
                                            <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
                                                {formatCurrency(b.total)} ({pct.toFixed(0)}%)
                                            </span>
                                        </div>
                                        <div className="horizontal-bar-track">
                                            <div className="horizontal-bar-fill" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No transactions recorded yet.</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 style={{ marginBottom: 0 }}>Statistical Baselines Table</h3>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {activeBaselineCount} of {sortedCats.length} categories active
                    </span>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Transactions</th>
                                <th className="cell-amount">Mean (μ)</th>
                                <th className="cell-amount">Std Dev (σ)</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedCats.map((cat) => {
                                const b = baselines[cat];
                                const isInsufficient = b.insufficientData || b.count < 3;

                                return (
                                    <tr key={cat}>
                                        <td>
                                            <strong>{cat}</strong>
                                        </td>
                                        <td>{b.count}</td>
                                        <td className="cell-amount">{formatCurrency(b.mean)}</td>
                                        <td className="cell-amount">{formatCurrency(b.standardDeviation)}</td>
                                        <td>
                                            {isInsufficient ? (
                                                <span className="badge" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>
                                                    Insufficient Data
                                                </span>
                                            ) : (
                                                <span className="badge badge-normal">Baseline Active</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
