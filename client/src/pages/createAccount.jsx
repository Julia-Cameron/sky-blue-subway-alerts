import { useState } from "react";
import { isAuthenticated, logingUser, registerUser } from "../services/authServices";
import { useNavigate } from "react-router-dom";

export default function CreateAccount() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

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
        <div>
            <br></br>
            <div className="registration-container">
                <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column', width: 'fit-content', textAlign: 'center', marginBottom: '16vh' }}>
                    <h1 className='text-buffer'>Join the Community</h1>
                    <img className="registration-image" src="/communityImage.png" alt="Subway Alerts Community Logo" />
                    <p className='text-buffer'>Help riders stay informed together</p>
                </div>

                {/* Header Section */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <h2 style={{ marginBottom: '8px' }}>Join the Community</h2>
                    <p style={{ color: '#666', margin: 0 }}>Help riders stay informed together</p>
                </div>

                {/* Styled Error Banner */}
                {error && (
                    <div style={{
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

                <div className="card" style={{ width: 'fit-content' }}>
                    <h2>Create Account</h2>
                    <hr></hr>
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="fullName"><h3>Full Name</h3></label>
                        <input
                            style={{ width: '30vw' }}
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
                            style={{ width: '30vw' }}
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
                            style={{ width: '30vw' }}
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
                            style={{ width: '30vw' }}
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
        </div>
    );
}
