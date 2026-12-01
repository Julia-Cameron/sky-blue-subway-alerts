import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { postReports, fetchLines, fetchStationsByLine } from "../services/reportServices";

export default function CreateReport() {
    // State keys match backend expectations
    const [formData, setFormData] = useState({ title: '', description: '', line: '', station: '' });
    const [lines, setLines] = useState([]);
    const [stations, setStations] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingStations, setLoadingStations] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false); // Success modal state
    const navigate = useNavigate(); 

    // 1. Fetch all lines on mount
    useEffect(() => {
        const loadLines = async () => {
            try {
                const data = await fetchLines();
                setLines(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error loading lines:", err);
            }
        };
        loadLines();
    }, []);

    // 2. Fetch stations whenever selected line changes
    useEffect(() => {
        if (!formData.line) return;

        const loadStations = async () => {
            try {
                setLoadingStations(true);
                const data = await fetchStationsByLine(formData.line);
                setStations(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error loading stations:", err);
                setStations([]);
            } finally {
                setLoadingStations(false);
            }
        };

        loadStations();
    }, [formData.line]);

    // Handle line change and clear station selection cleanly
    const handleLineChange = (e) => {
        const selectedLineId = e.target.value;
        if (!selectedLineId) {
            setFormData(prev => ({ ...prev, line: '', station: '' }));
            setStations([]);
        } else {
            setFormData(prev => ({ ...prev, line: selectedLineId, station: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Payload matches backend controller req.body requirements exactly
            const payload = {
                title: formData.title,
                description: formData.description,
                line: formData.line,
                station: formData.station
            };

            await postReports(payload);
            setShowSuccessModal(true); // Show modal instead of alert
        } catch (err) {
            setError(err.message || "Failed to submit report");
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setShowSuccessModal(false);
        navigate("/live-feed");
    };

    return (
        <div className="create-report-wrapper">
            <div className="report-card">
                {error && <div className="error-banner">{error}</div>}

                <div className="card-header-section">
                    <h2 className="card-heading">Create Report</h2>
                    <p className="card-subheading">Share real-time transit disruption updates</p>
                </div>
                <hr className="divider" />

                <form onSubmit={handleSubmit} className="report-form">
                    <div className="form-group">
                        <label htmlFor="title" className="input-label">Title</label>
                        <input 
                            className="form-input"
                            type="text" 
                            id="title" 
                            placeholder="Enter a title for your report" 
                            required 
                            value={formData.title} 
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div className="form-row-grid">
                        {/* Line Dropdown */}
                        <div className="form-group">
                            <label htmlFor="line" className="input-label">Line</label>
                            <select 
                                className="form-input form-select"
                                id="line" 
                                required 
                                value={formData.line} 
                                onChange={handleLineChange}
                            >
                                <option value="">Select a line</option>
                                {lines.map((line) => (
                                    <option key={line._id} value={line._id}>
                                        {line.name} {line.number ? `(Line ${line.number})` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Station Dropdown */}
                        <div className="form-group">
                            <label htmlFor="station" className="input-label">Station</label>
                            <select 
                                className="form-input form-select"
                                id="station" 
                                required 
                                disabled={!formData.line || loadingStations}
                                value={formData.station} 
                                onChange={(e) => setFormData({ ...formData, station: e.target.value })}
                            >
                                <option value="">
                                    {!formData.line 
                                        ? "Select a line first" 
                                        : loadingStations 
                                            ? "Loading stations..." 
                                            : "Select a station"}
                                </option>
                                {stations.map((station) => (
                                    <option key={station._id} value={station._id}>
                                        {station.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description" className="input-label">What happened?</label>
                        <textarea 
                            className="form-input form-textarea"
                            id="description" 
                            placeholder="Describe the issue in detail" 
                            required 
                            value={formData.description} 
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <button className="submit-btn" disabled={loading}>
                        {loading ? "Submitting Report..." : "Submit Report"}
                    </button>
                </form>

                <Link to="/live-feed" className="cancel-link">Cancel</Link>
            </div>

            {/* Success Modal Overlay */}
            {showSuccessModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="success-icon-wrapper">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#34C759" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </div>
                        <h3 className="modal-heading">Report Submitted!</h3>
                        <p className="modal-text">Your transit delay report has been successfully shared with the community.</p>
                        <button className="modal-action-btn" onClick={handleCloseModal}>
                            View Live Feed
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                .create-report-wrapper {
                    max-width: 600px;
                    margin: 0 auto;
                    animation: fadeIn 0.3s ease-out;
                    box-sizing: border-box;
                    position: relative;
                }
                .report-card {
                    background-color: #FFFFFF;
                    border-radius: 20px;
                    padding: 24px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    border: 1px solid #E5E5EA;
                }
                .card-header-section {
                    margin-bottom: 4px;
                }
                .card-heading {
                    margin: 0 0 4px 0;
                    font-size: 22px;
                    font-weight: 700;
                    color: #1C1C1E;
                    letter-spacing: -0.3px;
                }
                .card-subheading {
                    color: #8E8E93;
                    font-size: 14px;
                    margin: 0;
                    font-weight: 400;
                }
                .divider {
                    border: 0;
                    border-top: 1px solid #E5E5EA;
                    margin: 16px 0;
                }
                .report-form {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }
                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .input-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #3A3A3C;
                }
                .form-input {
                    width: 100%;
                    padding: 12px 14px;
                    border-radius: 12px;
                    border: 1px solid #C7C7CC;
                    background-color: #F9F9F9;
                    font-size: 15px;
                    color: #1C1C1E;
                    outline: none;
                    box-sizing: border-box;
                    transition: all 0.2s ease;
                }
                .form-input:focus {
                    border-color: #007AFF;
                    background-color: #FFFFFF;
                    box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.15);
                }
                .form-select {
                    appearance: none;
                    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238E8E93' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
                    background-repeat: no-repeat;
                    background-position: right 12px center;
                    background-size: 16px;
                    padding-right: 36px;
                }
                .form-textarea {
                    min-height: 120px;
                    resize: vertical;
                    font-family: inherit;
                }
                .form-row-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 16px;
                }
                .submit-btn {
                    width: 100%;
                    padding: 14px;
                    border-radius: 12px;
                    background-color: #007AFF;
                    color: #FFFFFF;
                    border: none;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.2s ease, transform 0.1s ease;
                    margin-top: 8px;
                }
                .submit-btn:hover:not(:disabled) {
                    background-color: #005ec4;
                }
                .submit-btn:active:not(:disabled) {
                    transform: scale(0.99);
                }
                .submit-btn:disabled {
                    background-color: #B0C4DE;
                    cursor: not-allowed;
                }
                .cancel-link {
                    display: block;
                    text-align: center;
                    margin-top: 16px;
                    text-decoration: none;
                    color: #8E8E93;
                    font-size: 14px;
                    font-weight: 500;
                    transition: color 0.2s ease;
                }
                .cancel-link:hover {
                    color: #1C1C1E;
                }
                .error-banner {
                    padding: 12px 16px;
                    background-color: rgba(255, 59, 48, 0.1);
                    color: #FF3B30;
                    border-radius: 10px;
                    text-align: center;
                    font-size: 14px;
                    font-weight: 500;
                    margin-bottom: 16px;
                    border: 1px solid rgba(255, 59, 48, 0.2);
                }
                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    animation: fadeIn 0.2s ease-out;
                    padding: 20px;
                }
                .modal-content {
                    background-color: #FFFFFF;
                    border-radius: 20px;
                    padding: 32px 24px;
                    width: 100%;
                    max-width: 380px;
                    text-align: center;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    animation: scaleUp 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .success-icon-wrapper {
                    width: 64px;
                    height: 64px;
                    background-color: rgba(52, 199, 89, 0.12);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 16px auto;
                }
                .modal-heading {
                    margin: 0 0 8px 0;
                    font-size: 20px;
                    font-weight: 700;
                    color: #1C1C1E;
                }
                .modal-text {
                    color: #8E8E93;
                    font-size: 14px;
                    line-height: 1.4;
                    margin: 0 0 24px 0;
                }
                .modal-action-btn {
                    width: 100%;
                    padding: 12px;
                    border-radius: 12px;
                    background-color: #007AFF;
                    color: #FFFFFF;
                    border: none;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background-color 0.2s ease;
                }
                .modal-action-btn:hover {
                    background-color: #005ec4;
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scaleUp {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
                @media (min-width: 768px) {
                    .form-row-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                    .report-card {
                        padding: 32px;
                    }
                }
            `}</style>
        </div>
    );
}