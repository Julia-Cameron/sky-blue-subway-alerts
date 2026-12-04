import { useState } from "react";
import { logingUser } from "../services/authServices";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // HandleSubmit Method
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await logingUser({ email, password });

            // Check the role from the response or localStorage
            const userRole = result.role || result.user?.role || localStorage.getItem('role');

            if (userRole === 'moderator' || userRole === 'admin') {
                navigate('/moderator-view'); // Send moderators to the admin suite
            } else {
                navigate('/live-feed'); // Send commuters to the live feed
            }
        } catch (err) {
            setError(err.message || 'Failed to sign in. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page-wrapper">
            <br />
            <br />
            {/* Header Section */}
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2 style={{ marginBottom: '8px' }}>Welcome to Subway Alerts</h2>

                <p style={{ color: '#666', margin: 0 }}>Sign-in to view the live feed and your reports</p>
            </div>

            {/* Styled Error Banner */}
            {error && (
                <div
                    className="login-error-banner"
                    style={{
                        width: '100%',
                        maxWidth: '420px',
                        marginBottom: '16px',
                        padding: '12px 16px',
                        backgroundColor: '#ffebee',
                        color: '#c62828',
                        border: '1px solid #ef9a9a',
                        borderRadius: '8px',
                        textAlign: 'center',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                        animation: 'shake 0.3s ease-in-out'
                    }}
                >
                    {error}
                </div>
            )}

            <div className="login-container">
                <div className="login-hero-column">
                    <h2 className="text-buffer">Welcome to</h2>
                    <img className="login-image" src="../../public/loginImage.png" alt="Subway Alerts Logo" />
                    <h1 className="text-buffer">Subway Alerts</h1>
                    <p className="text-buffer">Sign-in to view the live feed and your reports</p>
                </div>

                <div className="card login-card-responsive">
                    <h2>Login</h2>
                    <hr />
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="email"><h3>Email Address</h3></label>
                        <input
                            className="login-input-responsive"
                            type="email"
                            id="email"
                            name="email"
                            placeholder="your.email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label htmlFor="password"><h3>Password</h3></label>
                        <input
                            className="login-input-responsive"
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <br /><br />
                        <button
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                width: '100%',
                                padding: '12px',
                                marginTop: '8px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1,
                                transition: 'background-color 0.2s ease, opacity 0.2s ease'
                            }}
                            className="btn primary"
                            type="submit"
                            disabled={loading}
                        >
                            {loading && (
                                <span style={{
                                    width: '16px',
                                    height: '16px',
                                    border: '2px solid #ffffff',
                                    borderTop: '2px solid transparent',
                                    borderRadius: '50%',
                                    display: 'inline-block',
                                    animation: 'spin 0.8s linear infinite'
                                }} />
                            )}
                            {loading ? 'Signing in...' : 'Login'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center' }}>New to Subway Alerts? <a href="/create-account"><b>Create an account</b></a></p>
                </div>
            </div>

            <br />
            <br />
            <br />
            <br />

            <style>{`
                .login-page-wrapper,
                .login-page-wrapper * {
                    box-sizing: border-box;
                }
                .login-error-banner {
                    margin-left: auto;
                    margin-right: auto;
                }
                .login-container {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    align-items: center;
                    gap: 24px;
                    padding: 0 16px;
                    max-width: 100%;
                }
                .login-hero-column {
                    display: flex;
                    align-items: center;
                    flex-direction: column;
                    max-width: 100%;
                    text-align: center;
                }
                .login-image {
                    max-width: 100%;
                    height: auto;
                }
                .login-card-responsive {
                    width: 100%;
                    max-width: 440px;
                }
                .login-input-responsive {
                    width: 100%;
                    max-width: 100%;
                }
                @media (min-width: 768px) {
                    .login-card-responsive {
                        width: auto;
                        min-width: 360px;
                        max-width: 480px;
                    }
                    .login-input-responsive {
                        width: 30vw;
                        min-width: 280px;
                        max-width: 420px;
                    }
                }
            `}</style>
        </div>
    );
}