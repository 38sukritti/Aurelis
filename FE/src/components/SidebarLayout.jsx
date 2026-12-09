import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import TransactionModal from './TransactionModal';
import ImportCsvModal from './ImportCsvModal';
import AnomalyDrawer from './AnomalyDrawer';

export default function SidebarLayout() {
    const { user, loadingData, dataReady, logout } = useWorkspace();
    const navigate = useNavigate();
    const [splashVisible, setSplashVisible] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login', { replace: true });
        }
    }, [user, navigate]);

    useEffect(() => {
        if (dataReady || !loadingData) {
            const timer = setTimeout(() => setSplashVisible(false), 350);
            return () => clearTimeout(timer);
        }
    }, [dataReady, loadingData]);

    if (!user) return null;

    const initials = (user.name || 'U').charAt(0).toUpperCase();
    const formattedDate = new Date().toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const handleSignOut = () => {
        logout();
        navigate('/', { replace: true });
    };

    return (
        <>
            {splashVisible && !dataReady && (
                <div className="splash-screen">
                    <div className="splash-content">
                        <h1 className="splash-logo">AURELIS</h1>
                        <p className="splash-subtitle">Financial Intelligence</p>
                        <div className="splash-loader">Initializing statistical engine...</div>
                    </div>
                </div>
            )}

            <div className="app-container">
                <aside className="sidebar" aria-label="Primary sidebar">
                    <div className="sidebar-header">
                        <h2 className="logo">
                            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                                AURELIS
                            </Link>
                        </h2>
                        <span className="logo-sub">Financial Intelligence</span>
                    </div>

                    <nav className="sidebar-nav" aria-label="Workspace navigation">
                        <div className="nav-section">
                            <span className="nav-section-title">OVERVIEW</span>
                            <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="7" height="7" />
                                    <rect x="14" y="3" width="7" height="7" />
                                    <rect x="14" y="14" width="7" height="7" />
                                    <rect x="3" y="14" width="7" height="7" />
                                </svg>
                                Dashboard
                            </NavLink>
                            <NavLink to="/transactions" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="8" y1="6" x2="21" y2="6" />
                                    <line x1="8" y1="12" x2="21" y2="12" />
                                    <line x1="8" y1="18" x2="21" y2="18" />
                                    <line x1="3" y1="6" x2="3.01" y2="6" />
                                    <line x1="3" y1="12" x2="3.01" y2="12" />
                                    <line x1="3" y1="18" x2="3.01" y2="18" />
                                </svg>
                                Transactions
                            </NavLink>
                        </div>

                        <div className="nav-section">
                            <span className="nav-section-title">INTELLIGENCE</span>
                            <NavLink to="/anomalies" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                    <line x1="12" y1="9" x2="12" y2="13" />
                                    <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                                Anomalies
                            </NavLink>
                            <NavLink to="/analytics" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="20" x2="18" y2="10" />
                                    <line x1="12" y1="20" x2="12" y2="4" />
                                    <line x1="6" y1="20" x2="6" y2="14" />
                                </svg>
                                Analytics
                            </NavLink>
                            <NavLink to="/learning" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="23 7 16 12 23 17 23 7" />
                                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                                </svg>
                                Finance Videos
                            </NavLink>
                        </div>

                        <div className="nav-section">
                            <span className="nav-section-title">SYSTEM</span>
                            <NavLink to="/settings" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                </svg>
                                Settings
                            </NavLink>
                            <Link to="/" className="nav-item" style={{ color: 'var(--text-tertiary)', fontSize: '0.8rem' }}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                                About
                            </Link>
                        </div>
                    </nav>

                    <div className="sidebar-footer">
                        <div className="system-status">
                            <div className="status-indicator online" />
                            <span className="status-text">CLOUD DATA</span>
                        </div>
                    </div>

                    <div className="sidebar-user-section">
                        <div className="sidebar-avatar">{initials}</div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user.name || 'User'}</div>
                            <div className="sidebar-user-email">{user.email || ''}</div>
                        </div>
                        <button type="button" className="btn-signout" onClick={handleSignOut} title="Sign Out">
                            Sign Out
                        </button>
                    </div>
                </aside>

                <main className="main-content">
                    <header className="topbar">
                        <div className="topbar-left">
                            <span className="current-date">{formattedDate}</span>
                        </div>
                        <div className="topbar-right">
                            <Link to="/" className="btn" style={{ fontSize: '0.8125rem' }}>
                                About
                            </Link>
                            <div className="avatar-placeholder" title={user.name || 'User'}>{initials}</div>
                        </div>
                    </header>

                    <div className="view-container view-enter">
                        <Outlet />
                    </div>
                </main>
            </div>

            <TransactionModal />
            <ImportCsvModal />
            <AnomalyDrawer />
        </>
    );
}
