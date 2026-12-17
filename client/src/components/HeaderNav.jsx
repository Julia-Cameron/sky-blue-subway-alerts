/* eslint-disable no-unused-vars */
import { useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    getCurrentUser,
    isAuthenticated as checkAuthenticated,
    logoutUser,
    onAuthChange,
} from '../services/authServices.js';
import { LoginIcon, RegisterIcon, LiveFeedIcon, ModeratorIcon, SignOutIcon } from './Icons';
import MyProfile from './MyProfile.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

const PAGE_TITLES = {
    "/": "",
    "/create-account": "Create Account",
    "/log-in": "Log In",
    "/create-report": "Create Report",
    "/edit-report": "Edit Report"
};

let cachedUserRaw = null;
let cachedUserObj = null;

function getUserSnapshot() {
    const token = localStorage.getItem('token');
    if (!token) {
        cachedUserRaw = null;
        cachedUserObj = null;
        return null;
    }

    const raw = `${localStorage.getItem('user') || ''}|${localStorage.getItem('userName') || ''}|${localStorage.getItem('userEmail') || ''}|${localStorage.getItem('userId') || ''}|${localStorage.getItem('role') || ''}`;
    if (raw === cachedUserRaw) {
        return cachedUserObj;
    }

    cachedUserRaw = raw;
    cachedUserObj = getCurrentUser();
    return cachedUserObj;
}

export default function HeaderNav() {
    const user = useSyncExternalStore(onAuthChange, getUserSnapshot, () => null);
    const authenticated = useSyncExternalStore(onAuthChange, checkAuthenticated, () => false);

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();
    const pageSuffix = PAGE_TITLES[location.pathname];

    const displayName = user?.name || user?.username || user?.email || "User";

    async function signOut() {
        if (isSigningOut) return;

        setIsSigningOut(true);
        try {
            await logoutUser();
        } finally {
            setShowSignOutConfirm(false);
            setIsProfileOpen(false);
            setIsSigningOut(false);
            navigate("/log-in");
        }
    }

    return (
        <header className="site-header">
            <div className="site-header-inner">
                <div className="brand-group">
                    <Link to="/" className="brand-link">
                        <span className="brand-dot" aria-hidden="true" />
                        <span className="brand-title">Subway Alerts</span>
                    </Link>
                    {pageSuffix && <span className="route-pill">{pageSuffix}</span>}
                </div>

                {authenticated ? (
                    <nav className="header-nav" aria-label="Primary navigation">
                        <Link
                            to="/"
                            className={`header-nav-link ${location.pathname === "/" ? "is-active" : ""}`}
                        >
                            Live Feed
                        </Link>

                        <button
                            type="button"
                            onClick={() => setIsProfileOpen(true)}
                            className="header-profile-chip"
                            title={`Signed-in as: ${displayName}`}
                        >
                            <LoginIcon />
                            <span className="header-profile-text">{displayName}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowSignOutConfirm(true)}
                            disabled={isSigningOut}
                            className="header-action-btn header-signout-btn"
                        >
                            {isSigningOut ? "Signing out..." : "Sign out"}
                        </button>
                    </nav>
                ) : (
                    <nav className="header-nav" aria-label="Guest navigation">
                        <Link
                            to="/"
                            className={`header-nav-link ${location.pathname === "/" ? "is-active" : ""}`}
                        >
                            Live Feed
                        </Link>
                        <Link to="/create-account" className="header-nav-link">
                            Create Account
                        </Link>
                        <Link to="/log-in" className="header-action-btn header-signin-btn">
                            Sign In
                        </Link>
                    </nav>
                )}
            </div>

            <MyProfile
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
            />

            <ConfirmDialog
                open={showSignOutConfirm}
                tone="primary"
                icon="signout"
                title="Sign out?"
                message="You'll need to sign in again to create or edit reports."
                confirmLabel={isSigningOut ? "Signing out..." : "Sign out"}
                cancelLabel="Stay signed in"
                busy={isSigningOut}
                onConfirm={signOut}
                onCancel={() => setShowSignOutConfirm(false)}
            />

            <style>{`
                .site-header,
                .site-header * {
                    box-sizing: border-box;
                }

                .site-header {
                    position: sticky;
                    top: 0;
                    z-index: 100;
                    width: 100%;
                    background: linear-gradient(90deg, #1677ff 0%, #2589ff 100%);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.16);
                    box-shadow: 0 4px 18px rgba(11, 37, 69, 0.08);
                    color: #ffffff;
                }

                .site-header-inner {
                    max-width: 1120px;
                    margin: 0 auto;
                    min-height: 64px;
                    padding: 10px 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                }

                .brand-group {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-width: 0;
                }

                .brand-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    text-decoration: none;
                    color: #ffffff;
                    min-width: 0;
                }

                .brand-dot {
                    width: 10px;
                    height: 10px;
                    border-radius: 999px;
                    background-color: #ffffff;
                    box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.22);
                    flex-shrink: 0;
                }

                .brand-title {
                    font-family: var(--font-head, inherit);
                    font-size: clamp(1.1rem, 2.4vw, 1.35rem);
                    font-weight: 800;
                    letter-spacing: -0.015em;
                    line-height: 1.2;
                    white-space: nowrap;
                }

                .route-pill {
                    font-size: 0.75rem;
                    font-weight: 600;
                    padding: 3px 9px;
                    border-radius: 999px;
                    background: rgba(255, 255, 255, 0.16);
                    color: #ffffff;
                    white-space: nowrap;
                }

                .header-nav {
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    flex-wrap: wrap;
                    gap: 8px;
                    min-width: 0;
                }

                .header-nav-link {
                    text-decoration: none;
                    color: rgba(255, 255, 255, 0.92);
                    font-size: 0.875rem;
                    font-weight: 600;
                    padding: 7px 12px;
                    border-radius: 999px;
                    transition: background-color 0.18s ease, color 0.18s ease;
                    white-space: nowrap;
                }

                .header-nav-link:hover,
                .header-nav-link.is-active {
                    background: rgba(255, 255, 255, 0.16);
                    color: #ffffff;
                }

                .header-profile-chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    max-width: 220px;
                    padding: 6px 12px;
                    border-radius: 999px;
                    border: 1px solid rgba(255, 255, 255, 0.35);
                    background: rgba(255, 255, 255, 0.12);
                    color: #ffffff;
                    font-size: 0.8125rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.18s ease, border-color 0.18s ease;
                    min-width: 0;
                }

                .header-profile-chip:hover {
                    background: rgba(255, 255, 255, 0.22);
                    border-color: rgba(255, 255, 255, 0.6);
                }

                .header-profile-text {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    min-width: 0;
                }

                .header-action-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    text-decoration: none;
                    padding: 7px 14px;
                    border-radius: 999px;
                    font-size: 0.8125rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: transform 0.15s ease, background-color 0.18s ease, opacity 0.18s ease;
                    white-space: nowrap;
                }

                .header-action-btn:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .header-signin-btn {
                    background: #ffffff;
                    color: #1677ff;
                    border: 1px solid #ffffff;
                }

                .header-signin-btn:hover {
                    background: #f2f7ff;
                }

                .header-signout-btn {
                    background: transparent;
                    color: #ffffff;
                    border: 1px solid rgba(255, 255, 255, 0.45);
                }

                .header-signout-btn:hover:not(:disabled) {
                    background: rgba(255, 255, 255, 0.16);
                    border-color: #ffffff;
                }

                @media (max-width: 680px) {
                    .site-header-inner {
                        flex-direction: column;
                        align-items: stretch;
                        gap: 10px;
                        padding: 12px 14px;
                    }

                    .brand-group {
                        justify-content: space-between;
                    }

                    .header-nav {
                        justify-content: flex-start;
                        gap: 8px;
                    }

                    .header-profile-chip {
                        max-width: 100%;
                        flex: 1 1 auto;
                        justify-content: flex-start;
                    }

                    .header-profile-text {
                        max-width: 180px;
                    }
                }
            `}</style>
        </header>
    );
}