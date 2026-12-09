import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';

const SANDBOX_CATEGORIES = [
    { key: 'Dining', label: 'Dining Out (Avg: ₹400, σ: ₹90)', mean: 400, std: 90 },
    { key: 'Groceries', label: 'Groceries (Avg: ₹2,800, σ: ₹450)', mean: 2800, std: 450 },
    { key: 'Subscriptions', label: 'Subscriptions (Avg: ₹650, σ: ₹60)', mean: 650, std: 60 },
    { key: 'Travel', label: 'Travel & Cab (Avg: ₹3,200, σ: ₹800)', mean: 3200, std: 800 },
    { key: 'Shopping', label: 'Shopping (Avg: ₹1,800, σ: ₹500)', mean: 1800, std: 500 }
];

export default function LandingPage() {
    const { user } = useWorkspace();
    const [selectedCategory, setSelectedCategory] = useState('Dining');
    const [testAmount, setTestAmount] = useState('1250');
    const [threshold, setThreshold] = useState(3.0);

    const simulation = useMemo(() => {
        const category = SANDBOX_CATEGORIES.find((c) => c.key === selectedCategory) || SANDBOX_CATEGORIES[0];
        const parsedAmount = parseFloat(testAmount);
        const amount = Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0;
        const z = (amount - category.mean) / category.std;
        const absZ = Math.abs(z);

        let statusText = 'NORMAL SPENDING';
        let zColor = 'var(--status-success)';
        let badgeStyle = {
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            color: '#10b981',
            borderColor: 'rgba(16, 185, 129, 0.3)'
        };

        if (absZ >= threshold + 2.0) {
            statusText = 'CRITICAL ANOMALY';
            zColor = 'var(--status-danger)';
            badgeStyle = {
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#ef4444',
                borderColor: 'rgba(239, 68, 68, 0.3)'
            };
        } else if (absZ >= threshold + 1.0) {
            statusText = 'HIGH ANOMALY';
            zColor = '#f97316';
            badgeStyle = {
                backgroundColor: 'rgba(249, 115, 22, 0.15)',
                color: '#f97316',
                borderColor: 'rgba(249, 115, 22, 0.3)'
            };
        } else if (absZ >= threshold) {
            statusText = 'MODERATE ANOMALY';
            zColor = 'var(--status-warning)';
            badgeStyle = {
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: '#f59e0b',
                borderColor: 'rgba(245, 158, 11, 0.3)'
            };
        }

        return {
            mean: category.mean,
            std: category.std,
            z,
            statusText,
            zColor,
            badgeStyle
        };
    }, [selectedCategory, testAmount, threshold]);

    const firstName = user?.name ? user.name.split(' ')[0] || user.name : '';
    const initial = firstName ? firstName.charAt(0).toUpperCase() : 'U';

    return (
        <div className="landing-page">
            <nav className="landing-nav" role="navigation" aria-label="Main navigation">
                <div className="nav-brand">
                    <Link to="/" className="nav-logo">
                        AURELIS
                    </Link>
                    <span className="nav-tagline">Financial Intelligence</span>
                </div>

                <div className="nav-links">
                    <a href="#philosophy" className="nav-link">
                        Philosophy
                    </a>
                    <a href="#how-it-works" className="nav-link">
                        How It Works
                    </a>
                    <a href="#simulator" className="nav-link">
                        Interactive Sandbox
                    </a>
                    <a href="#features" className="nav-link">
                        Capabilities
                    </a>
                </div>

                <div className="nav-actions">
                    {user && user.name ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        background: 'var(--accent-primary)',
                                        color: '#000',
                                        fontWeight: 600,
                                        fontSize: '0.75rem'
                                    }}
                                >
                                    {initial}
                                </span>
                                <span>Hi, {firstName}</span>
                            </span>
                            <Link to="/dashboard" className="btn btn-primary">
                                Go to Dashboard
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn">
                                Sign In
                            </Link>
                            <Link to="/login" className="btn btn-primary">
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            <section className="hero" aria-labelledby="hero-heading">
                <div className="hero-content">
                    <div className="hero-badge">
                        <span className="hero-badge-dot" aria-hidden="true" />
                        Personalized Spending Intelligence
                    </div>

                    <h1 className="hero-title" id="hero-heading">
                        Master Your Cashflow.
                        <br />
                        <strong>Spot What Others Miss.</strong>
                    </h1>

                    <p className="hero-subtitle">
                        Most expense trackers force you into rigid, arbitrary budgets. AURELIS learns your authentic
                        historical patterns, establishing a personal baseline for each category to surface genuine
                        spending spikes, silent subscriptions, and lifestyle creep.
                    </p>

                    <div className="hero-cta">
                        <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary">
                            {user ? 'Go to Dashboard →' : 'Open Workspace →'}
                        </Link>
                        <a href="#simulator" className="btn">
                            Try Interactive Sandbox ↓
                        </a>
                    </div>

                    <div className="hero-stats-strip">
                        <div className="stat-item">
                            <div className="stat-number">Adaptive</div>
                            <div className="stat-label">Personal Baselines</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-number">100% Private</div>
                            <div className="stat-label">Isolated User Ledgers</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-number">Instant</div>
                            <div className="stat-label">Statement CSV Import</div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="section-divider" id="philosophy" />

            <section className="section" aria-labelledby="problem-heading">
                <div className="section-label">The Core Difference</div>
                <h2 className="section-title" id="problem-heading">
                    Static budgets fail because spending is personal.
                    <br />
                    Context changes everything.
                </h2>
                <p className="section-body">
                    A ₹4,000 dinner might be normal for a celebratory weekend, but unusual for a Tuesday lunch. Fixed
                    monthly caps don&apos;t tell you if a transaction is truly anomalous. AURELIS calculates deviation
                    relative to your historical distribution in each category.
                </p>

                <div className="example-grid" aria-label="Example comparison of baseline spending">
                    <div className="example-card normal-card">
                        <div className="example-header">
                            <span className="example-tag normal">Typical Pattern</span>
                            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>Dining Out</span>
                        </div>
                        <div className="example-amount">₹420</div>
                        <div className="example-meta">Baseline Profile: Mean = ₹400 &bull; Spread (σ) = ₹100</div>
                        <div className="example-explanation">
                            Aligned with your typical routine spending. Sits comfortably within standard variation for
                            weekday meals.
                            <br />
                            <span className="example-math-pill">+0.20σ from personal baseline (Normal)</span>
                        </div>
                    </div>

                    <div className="example-card anomaly-card">
                        <div className="example-header">
                            <span className="example-tag anomaly">Anomaly Detected</span>
                            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>Dining Out</span>
                        </div>
                        <div className="example-amount">₹1,850</div>
                        <div className="example-meta">Baseline Profile: Mean = ₹400 &bull; Spread (σ) = ₹100</div>
                        <div className="example-explanation">
                            Material outlier detected. This charge exceeds your normal dining baseline by more than 14
                            standard deviations.
                            <br />
                            <span className="example-math-pill" style={{ color: 'var(--status-danger)' }}>
                                +14.50σ Outlier Flag (Requires Review)
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="section-divider" id="simulator" />

            <section className="section" aria-labelledby="calc-heading">
                <div className="section-label">Interactive Sandbox</div>
                <h2 className="section-title" id="calc-heading">
                    Experience Baseline Intelligence
                </h2>
                <p className="section-body">
                    Adjust transaction values and sensitivity thresholds to see how AURELIS categorizes routine charges
                    versus genuine outliers in real time.
                </p>

                <div className="interactive-calculator" aria-label="Interactive baseline simulator">
                    <div className="calc-grid">
                        <div className="calc-inputs">
                            <div className="calc-group">
                                <label className="calc-label" htmlFor="sim-category">
                                    Category
                                </label>
                                <select
                                    id="sim-category"
                                    className="calc-select"
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                >
                                    {SANDBOX_CATEGORIES.map((cat) => (
                                        <option key={cat.key} value={cat.key}>
                                            {cat.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="calc-group">
                                <label className="calc-label" htmlFor="sim-amount">
                                    Test Transaction Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    id="sim-amount"
                                    className="calc-input"
                                    value={testAmount}
                                    min="1"
                                    step="10"
                                    onChange={(e) => setTestAmount(e.target.value)}
                                    placeholder="e.g. 1250"
                                />
                            </div>

                            <div className="calc-group">
                                <label className="calc-label" htmlFor="sim-threshold">
                                    Sensitivity Threshold:{' '}
                                    <strong style={{ color: 'var(--accent-primary)' }}>{threshold.toFixed(1)}σ</strong>
                                </label>
                                <input
                                    type="range"
                                    id="sim-threshold"
                                    className="calc-slider"
                                    aria-label="Sensitivity threshold in standard deviations"
                                    min="2.0"
                                    max="4.0"
                                    step="0.1"
                                    value={threshold}
                                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                                />
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        fontSize: '0.75rem',
                                        color: 'var(--text-tertiary)',
                                        marginTop: '0.25rem'
                                    }}
                                >
                                    <span>Sensitive (2.0σ)</span>
                                    <span>Balanced (3.0σ)</span>
                                    <span>High Tolerance (4.0σ)</span>
                                </div>
                            </div>
                        </div>

                        <div className="calc-output" aria-live="polite" aria-label="Calculation output">
                            <div className="calc-metric-row">
                                <span className="calc-metric-label">Category Mean (μ)</span>
                                <span className="calc-metric-val">₹{simulation.mean.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="calc-metric-row">
                                <span className="calc-metric-label">Standard Deviation (σ)</span>
                                <span className="calc-metric-val">₹{simulation.std.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="calc-metric-row">
                                <span className="calc-metric-label">Z-Score Deviation</span>
                                <span
                                    className="calc-metric-val"
                                    style={{ fontSize: '1.1rem', fontWeight: 700, color: simulation.zColor }}
                                >
                                    {simulation.z >= 0 ? '+' : ''}
                                    {simulation.z.toFixed(2)}σ
                                </span>
                            </div>
                            <div
                                className="calc-metric-row"
                                style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}
                            >
                                <span className="calc-metric-label">Classification</span>
                                <span className="calc-badge" style={simulation.badgeStyle}>
                                    {simulation.statusText}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="section-divider" id="how-it-works" />

            <section className="section" aria-labelledby="steps-heading">
                <div className="section-label">The Pipeline</div>
                <h2 className="section-title" id="steps-heading">
                    Continuous Financial Clarity
                </h2>
                <p className="section-body">
                    Every transaction you record or import effortlessly builds your personal financial intelligence model.
                </p>

                <div className="steps-grid">
                    <div className="step-card">
                        <div className="step-number">1</div>
                        <h3 className="step-title">Categorization</h3>
                        <p className="step-desc">
                            Transactions are partitioned by purpose (Groceries, Bills, Transport, Dining) to isolate
                            distinct habit profiles.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-number">2</div>
                        <h3 className="step-title">Baseline Learning</h3>
                        <p className="step-desc">
                            The platform computes your authentic rolling mean and standard deviation across your unique
                            spending history.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-number">3</div>
                        <h3 className="step-title">Deviation Detection</h3>
                        <p className="step-desc">
                            New charges are evaluated against their category baseline to measure variance, unexpected fee
                            jumps, and outliers.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-number">4</div>
                        <h3 className="step-title">Actionable Insights</h3>
                        <p className="step-desc">
                            Anomalies are flagged in your executive dashboard with curated tactical masterclasses to help
                            you plug leaks immediately.
                        </p>
                    </div>
                </div>
            </section>

            <div className="section-divider" id="features" />

            <section className="section" aria-labelledby="features-heading">
                <div className="section-label">Key Highlights</div>
                <h2 className="section-title" id="features-heading">
                    Built for Speed, Privacy, and Control
                </h2>

                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                        </div>
                        <h3 className="feature-title">Universal CSV Import</h3>
                        <p className="feature-desc">
                            Seamlessly import statements from your banks, credit cards, or spreadsheets with automated
                            column mapping.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                            </svg>
                        </div>
                        <h3 className="feature-title">Strict Data Isolation</h3>
                        <p className="feature-desc">
                            Support for multiple user accounts. Each account maintains its own private, segregated
                            transaction ledger.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="23 7 16 12 23 17 23 7" />
                                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                            </svg>
                        </div>
                        <h3 className="feature-title">Integrated Academy</h3>
                        <p className="feature-desc">
                            Dynamic video masterclasses and financial playbooks curated to target your exact identified
                            spending vulnerabilities.
                        </p>
                    </div>
                </div>
            </section>

            <div className="cta-banner">
                <h2>Take control of your financial baseline.</h2>
                <p>
                    Sign in to your private workspace, import your bank statements, and discover actionable spending
                    intelligence.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
                    <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
                        {user ? 'Launch Dashboard' : 'Sign In / Launch Workspace'}
                    </Link>
                </div>
            </div>

            <footer className="landing-footer">
                <div>
                    <div className="footer-brand">AURELIS</div>
                    <div className="footer-text">Personal Wealth &amp; Spending Intelligence</div>
                </div>
                <div className="footer-text">&copy; 2026 AURELIS. Private personal finance intelligence platform.</div>
            </footer>
        </div>
    );
}
