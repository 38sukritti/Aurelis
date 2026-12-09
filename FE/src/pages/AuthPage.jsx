import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
    const { user, login, register, demoLogin } = useWorkspace();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('login');
    const [loading, setLoading] = useState(false);

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginErrors, setLoginErrors] = useState({});

    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regConfirm, setRegConfirm] = useState('');
    const [regErrors, setRegErrors] = useState({});

    useEffect(() => {
        if (user) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, navigate]);

    const switchTab = (tab) => {
        setActiveTab(tab);
        setLoginErrors({});
        setRegErrors({});
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        const email = loginEmail.trim();

        if (!email) errors.email = 'Please enter your email address.';
        if (!loginPassword) errors.password = 'Please enter your password.';

        setLoginErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            const signedInUser = await login(email, loginPassword);
            showToast(`Welcome back, ${signedInUser.name}!`, 'success');
            navigate('/dashboard', { replace: true });
        } catch (error) {
            if (error.status === 401) {
                setLoginErrors({ password: 'Incorrect email or password.' });
            } else {
                showToast(error.message, 'danger');
            }
            setLoading(false);
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        const name = regName.trim();
        const email = regEmail.trim();

        if (!name) errors.name = 'Full name is required.';
        if (!email) {
            errors.email = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Enter a valid email address.';
        }

        if (!regPassword) {
            errors.password = 'Password is required.';
        } else if (regPassword.length < 6) {
            errors.password = 'Password must be at least 6 characters.';
        }

        if (regPassword && regConfirm !== regPassword) {
            errors.confirm = 'Passwords do not match.';
        }

        setRegErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        try {
            await register(name, email, regPassword);
            showToast(`Account created! Welcome, ${name}.`, 'success');
            navigate('/dashboard', { replace: true });
        } catch (error) {
            if (error.status === 409) {
                setRegErrors({ email: 'An account with this email already exists.' });
            } else if (error.status === 400) {
                setRegErrors({ email: error.message });
            } else {
                showToast(error.message, 'danger');
            }
            setLoading(false);
        }
    };

    const handleDemoClick = async () => {
        setLoading(true);
        try {
            await demoLogin();
            showToast('Logged in as Demo User!', 'success');
            navigate('/dashboard', { replace: true });
        } catch (error) {
            showToast(error.message, 'danger');
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <header className="auth-nav">
                <Link to="/" className="auth-nav-logo">
                    AURELIS
                </Link>
                <Link to="/" className="btn" style={{ padding: '0.35rem 0.85rem', fontSize: '0.8125rem' }}>
                    &larr; Back to About
                </Link>
            </header>

            <main className="auth-page">
                <div className="auth-card">
                    <div className="auth-brand">
                        <span className="auth-logo">AURELIS</span>
                        <span className="auth-tagline">Spending Anomaly Intelligence</span>
                    </div>

                    <div className="auth-tabs" role="tablist">
                        <button
                            type="button"
                            className={`auth-tab${activeTab === 'login' ? ' tab-active' : ''}`}
                            role="tab"
                            aria-selected={activeTab === 'login'}
                            onClick={() => switchTab('login')}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            className={`auth-tab${activeTab === 'register' ? ' tab-active' : ''}`}
                            role="tab"
                            aria-selected={activeTab === 'register'}
                            onClick={() => switchTab('register')}
                        >
                            Create Account
                        </button>
                    </div>

                    {activeTab === 'login' ? (
                        <div role="tabpanel">
                            <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="login-email">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        id="login-email"
                                        className={`form-input${loginErrors.email ? ' input-error' : ''}`}
                                        placeholder="alex@aurelis.io"
                                        autoComplete="email"
                                        value={loginEmail}
                                        onChange={(e) => {
                                            setLoginEmail(e.target.value);
                                            setLoginErrors((prev) => ({ ...prev, email: '' }));
                                        }}
                                    />
                                    {loginErrors.email && <span className="form-error" aria-live="polite">{loginErrors.email}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="login-password">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        id="login-password"
                                        className={`form-input${loginErrors.password ? ' input-error' : ''}`}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        value={loginPassword}
                                        onChange={(e) => {
                                            setLoginPassword(e.target.value);
                                            setLoginErrors((prev) => ({ ...prev, password: '' }));
                                        }}
                                    />
                                    {loginErrors.password && <span className="form-error" aria-live="polite">{loginErrors.password}</span>}
                                </div>

                                <button type="submit" className="auth-submit" disabled={loading}>
                                    {loading ? 'Signing In...' : 'Sign In to Dashboard'}
                                </button>
                                <button type="button" className="demo-login-btn" onClick={handleDemoClick} disabled={loading}>
                                    Sign In as Demo User
                                </button>
                            </form>

                            <p className="auth-footer-note">
                                Don&apos;t have an account?{' '}
                                <button type="button" className="auth-footer-link" onClick={() => switchTab('register')}>
                                    Create one now
                                </button>
                            </p>
                        </div>
                    ) : (
                        <div role="tabpanel">
                            <form className="auth-form" onSubmit={handleRegisterSubmit} noValidate>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="reg-name">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        id="reg-name"
                                        className={`form-input${regErrors.name ? ' input-error' : ''}`}
                                        placeholder="Alex Vance"
                                        autoComplete="name"
                                        value={regName}
                                        onChange={(e) => {
                                            setRegName(e.target.value);
                                            setRegErrors((prev) => ({ ...prev, name: '' }));
                                        }}
                                    />
                                    {regErrors.name && <span className="form-error" aria-live="polite">{regErrors.name}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="reg-email">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        id="reg-email"
                                        className={`form-input${regErrors.email ? ' input-error' : ''}`}
                                        placeholder="alex@example.com"
                                        autoComplete="email"
                                        value={regEmail}
                                        onChange={(e) => {
                                            setRegEmail(e.target.value);
                                            setRegErrors((prev) => ({ ...prev, email: '' }));
                                        }}
                                    />
                                    {regErrors.email && <span className="form-error" aria-live="polite">{regErrors.email}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="reg-password">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        id="reg-password"
                                        className={`form-input${regErrors.password ? ' input-error' : ''}`}
                                        placeholder="At least 6 characters"
                                        autoComplete="new-password"
                                        value={regPassword}
                                        onChange={(e) => {
                                            setRegPassword(e.target.value);
                                            setRegErrors((prev) => ({ ...prev, password: '' }));
                                        }}
                                    />
                                    {regErrors.password && <span className="form-error" aria-live="polite">{regErrors.password}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="reg-confirm">
                                        Confirm Password
                                    </label>
                                    <input
                                        type="password"
                                        id="reg-confirm"
                                        className={`form-input${regErrors.confirm ? ' input-error' : ''}`}
                                        placeholder="Repeat your password"
                                        autoComplete="new-password"
                                        value={regConfirm}
                                        onChange={(e) => {
                                            setRegConfirm(e.target.value);
                                            setRegErrors((prev) => ({ ...prev, confirm: '' }));
                                        }}
                                    />
                                    {regErrors.confirm && <span className="form-error" aria-live="polite">{regErrors.confirm}</span>}
                                </div>

                                <button type="submit" className="auth-submit" disabled={loading}>
                                    {loading ? 'Creating Account...' : 'Create My Account'}
                                </button>
                            </form>

                            <p className="auth-footer-note">
                                Already have an account?{' '}
                                <button type="button" className="auth-footer-link" onClick={() => switchTab('login')}>
                                    Sign in here
                                </button>
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
