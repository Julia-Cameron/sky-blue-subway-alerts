import { useState } from "react";
import { isAuthenticated, logingUser, registerUser } from "../services/authServices";
import { useLocation, useNavigate } from "react-router-dom";

export default function CreateAccount() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const result = await registerUser({ name, email, password });

            if (!isAuthenticated()) {
                await logingUser({ email, password });
            }

            console.log('User Registered & Signed In Successfully', result);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Failed to create account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page-wrapper">
            <br />
            {location.state?.accountDeleted === true && (
                <div className="register-success-banner" role="status">
                    <span>Your account has been deleted successfully.</span>
                    <button
                        type="button"
                        aria-label="Dismiss confirmation"
                        onClick={() => navigate(location.pathname, { replace: true, state: null })}
                    >
                        &times;
                    </button>
                </div>
            )}
            <div className="registration-container">
                <div className="register-hero-column">
                    <h1 className='text-buffer'>Join the Community</h1>
                    <img className="registration-image" src="/communityImage.png" alt="Subway Alerts Community Logo" />
                    <p className='text-buffer'>Help riders stay informed together</p>
                </div>

                {/* Styled Error Banner */}
                {error && (
                    <div className="register-error-banner" style={{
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
                    }}>
                        {error}
                    </div>
                )}

                <div className="card register-card-responsive">
                    <h2>Create Account</h2>
                    <hr></hr>
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="fullName"><h3>Full Name</h3></label>
                        <input
                            className="register-input-responsive"
                            type="text"
                            id="fullName"
                            name="fullName"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <label htmlFor="email"><h3>Email Address</h3></label>
                        <input
                            className="register-input-responsive"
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
                            className="register-input-responsive"
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Enter at least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <label htmlFor="confirmPassword"><h3>Confirm Password</h3></label>
                        <input
                            className="register-input-responsive"
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            placeholder="Re-enter your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />

                        <br></br><br></br>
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
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>
                    <p style={{ textAlign: 'center' }}>Already have an account? <a href="/log-in"><b>Sign-in</b></a></p>
                </div>
            </div>

            <br></br>

            <style>{`
                .register-page-wrapper, 
                .register-page-wrapper * {
                    box-sizing: border-box;
                }
                .register-error-banner {
                    margin-left: auto;
                    margin-right: auto;
                }
                .register-success-banner {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    max-width: 420px;
                    margin: 0 auto 16px;
                    padding: 10px 14px;
                    border-radius: 12px;
                    background: rgba(18, 184, 134, 0.12);
                    color: #0e9f6e;
                    border: 1px solid rgba(18, 184, 134, 0.25);
                    font-size: 0.85rem;
                    font-weight: 600;
                }
                .register-success-banner button {
                    border: 0;
                    background: transparent;
                    color: inherit;
                    font-size: 1.25rem;
                    cursor: pointer;
                }
                .registration-container {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    align-items: center;
                    gap: 24px;
                    padding: 0 16px;
                    max-width: 100%;
                }
                .register-hero-column {
                    display: flex;
                    align-items: center;
                    flex-direction: column;
                    max-width: 100%;
                    text-align: center;
                }
                .registration-image {
                    max-width: 100%;
                    height: auto;
                }
                .register-card-responsive {
                    width: 100%;
                    max-width: 440px;
                }
                .register-input-responsive {
                    width: 100%;
                    max-width: 100%;
                }
                @media (min-width: 768px) {
                    .register-card-responsive {
                        width: auto;
                        max-width: 480px;
                        min-width: 360px;
                    }
                    .register-input-responsive {
                        width: 30vw;
                        min-width: 280px;
                        max-width: 420px;
                    }
                }
            `}</style>
        </div>
    );
}
