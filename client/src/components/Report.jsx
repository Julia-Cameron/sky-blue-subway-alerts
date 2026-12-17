import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { voteOnReport, fetchLines, fetchStationsByLine } from "../services/reportServices";
import ConfirmDialog from "./ConfirmDialog.jsx";

function decodeJwtPayload(token) {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

function getResolvedCurrentUser() {
    let parsedUser = null;
    try {
        const rawUser = localStorage.getItem("user");
        if (rawUser) parsedUser = JSON.parse(rawUser);
    } catch {
        parsedUser = null;
    }

    const token = localStorage.getItem("token");
    const jwtPayload = token ? decodeJwtPayload(token) : null;

    const userId =
        localStorage.getItem("userId") ||
        parsedUser?._id ||
        parsedUser?.id ||
        parsedUser?.userId ||
        jwtPayload?.userId ||
        jwtPayload?.id ||
        jwtPayload?.sub ||
        null;

    const email =
        localStorage.getItem("userEmail") ||
        parsedUser?.email ||
        jwtPayload?.email ||
        null;

    return { userId, email };
}

// Helper function to format dates into relative time
function formatRelativeTime(dateString) {
    if (!dateString) return "Today";
    
    const now = new Date();
    const eventDate = new Date(dateString);
    const diffInSeconds = Math.floor((now - eventDate) / 1000);

    if (diffInSeconds < 60) {
        return "Just now";
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
        return `${diffInMinutes} ${diffInMinutes === 1 ? 'min' : 'mins'} ago`;
    }
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
        return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    }
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) {
        return "1 day ago";
    }
    
    if (diffInDays < 30) {
        return `${diffInDays} days ago`;
    }
    
    return eventDate.toLocaleDateString();
}

export default function Report({
    id,
    title,
    description,
    lineNumber,
    lineStation,
    date,
    userOwnsThis,
    confirmedCount,
    voters,
    createdBy,
    onReportUpdated,
    onReportDeleted,
}) {
    const [stillHappening, setStillHappening] = useState(confirmedCount || 0);
    const [loadingVote, setLoadingVote] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [notice, setNotice] = useState(null);
    const [showUpdatedDialog, setShowUpdatedDialog] = useState(false);
    const navigate = useNavigate();

    // Guests and expired sessions get a friendly sign-in prompt instead of a browser alert
    function showError(err, fallback) {
        const message = err?.message || fallback;
        if (!err || !localStorage.getItem("token") || /token|not authorized/i.test(message)) {
            setNotice({ signIn: true });
        } else {
            setNotice({ title: "Something went wrong", message });
        }
    }
    
    // Modal & Edit state
    const [showEditModal, setShowEditModal] = useState(false);
    const [editTitle, setEditTitle] = useState(title || "");
    const [editDescription, setEditDescription] = useState(description || "");
    
    // Extract initial line & station IDs if passed as objects or strings
    const initialLineId = typeof lineNumber === 'object' ? lineNumber?._id : lineNumber;
    const initialStationId = typeof lineStation === 'object' ? lineStation?._id : lineStation;

    const [editLine, setEditLine] = useState(initialLineId || "");
    const [editStation, setEditStation] = useState(initialStationId || "");

    const [lines, setLines] = useState([]);
    const [stations, setStations] = useState([]);
    const [loadingStations, setLoadingStations] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [modalError, setModalError] = useState("");
    
    const { userId: currentUserId, email: currentUserEmail } = getResolvedCurrentUser();
    const [hasVoted, setHasVoted] = useState(
        Array.isArray(voters) && currentUserId 
            ? voters.some(voterId => voterId.toString() === currentUserId.toString()) 
            : false
    );

    // Ownership check supporting explicit flag, creator object/string ID, or email fallback
    const creatorObj = typeof createdBy === 'object' && createdBy !== null ? createdBy : null;
    const creatorId = creatorObj?._id || creatorObj?.id || createdBy;
    const creatorEmail = creatorObj?.email;

    const matchesId = Boolean(
        creatorId &&
        currentUserId &&
        creatorId.toString() === currentUserId.toString()
    );
    const matchesEmail = Boolean(
        creatorEmail &&
        currentUserEmail &&
        creatorEmail.toLowerCase() === currentUserEmail.toLowerCase()
    );
    const userOwned = Boolean(userOwnsThis || matchesId || matchesEmail);

    function openEditModal() {
        setEditTitle(title || "");
        setEditDescription(description || "");
        setEditLine(initialLineId || "");
        setEditStation(initialStationId || "");
        setModalError("");
        setShowEditModal(true);
    }

    // Fetch lines when opening modal
    useEffect(() => {
        if (!showEditModal) return;

        const loadLines = async () => {
            try {
                const data = await fetchLines();
                setLines(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error loading lines for edit:", err);
            }
        };
        loadLines();
    }, [showEditModal]);

    // Fetch stations when editLine changes (only fetch when line is valid)
    useEffect(() => {
        if (!editLine) return;

        let isMounted = true;
        const loadStations = async () => {
            try {
                setLoadingStations(true);
                const data = await fetchStationsByLine(editLine);
                if (isMounted) {
                    setStations(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Error loading stations for edit:", err);
                if (isMounted) {
                    setStations([]);
                }
            } finally {
                if (isMounted) {
                    setLoadingStations(false);
                }
            }
        };

        loadStations();

        return () => {
            isMounted = false;
        };
    }, [editLine]);

    // Handle line change and clear station cleanly without effect lint warnings
    const handleLineEditChange = (e) => {
        const selectedLineId = e.target.value;
        setEditLine(selectedLineId);
        setEditStation("");
        if (!selectedLineId) {
            setStations([]);
        }
    };

    async function handleStillHappening() {
        if (loadingVote || hasVoted) return;

        if (!localStorage.getItem("token")) {
            showError(null);
            return;
        }

        try {
            setLoadingVote(true);
            const result = await voteOnReport(id);
            setStillHappening(result.votes);
            setHasVoted(true);
        } catch (err) {
            showError(err, "Could not record vote. Try again.");
        } finally {
            setLoadingVote(false);
        }
    }

    async function handleUpdateSubmit(e) {
        e.preventDefault();
        setModalError("");
        setIsUpdating(true);

        try {
            if (onReportUpdated) {
                await onReportUpdated(id, { 
                    title: editTitle, 
                    description: editDescription,
                    line: editLine,
                    station: editStation
                });
            }
            setShowUpdatedDialog(true);
        } catch (err) {
            setModalError(err.message || "Failed to update report");
        } finally {
            setIsUpdating(false);
        }
    }

    async function handleDeleteReport() {
        if (isDeleting) return;

        try {
            setIsDeleting(true);
            if (onReportDeleted) {
                await onReportDeleted(id);
            } else {
                const token = localStorage.getItem("token");
                const response = await fetch(`/api/reports/${id}`, {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                });
                if (!response.ok) {
                    const errData = await response.json().catch(() => ({}));
                    throw new Error(errData.message || "Failed to delete report");
                }
            }
        } catch (err) {
            showError(err, "Could not delete report. Try again.");
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    }

    const displayLine = typeof lineNumber === 'object' ? lineNumber?.name || lineNumber?.number : (lineNumber || 'Line 1');
    const displayStation = typeof lineStation === 'object' ? lineStation?.name : (lineStation || 'Main Station');

    // Ensure displayTitle strictly falls back to "Transit Delay" and never maps to description
    const displayTitle = title && title.trim() !== "" ? title : "Transit Delay";

    return (
        <div className="report-card">
            <div className="report-content">
                <div className="report-line-badge">
                    {displayLine}
                </div>

                <div className="report-details">
                    <div className="report-header-row">
                        <b className="report-title">{displayTitle}</b>
                        <span className="badge-active">Active</span>
                    </div>

                    {userOwned && (
                        <span className="chip yours">Your report</span>
                    )}

                    <p className="report-desc">{description || "No description provided."}</p>
                    <p className="report-station">Station: {displayStation}</p>
                    <p className="report-date">Reported: {formatRelativeTime(date)}</p>
                </div>
            </div>
            
            <div className="report-actions">
                <button 
                    type="button"
                    className={`btn-like ${hasVoted ? 'voted' : ''}`}
                    onClick={handleStillHappening}
                    disabled={loadingVote || hasVoted}
                >
                    <svg 
                        className="like-icon"
                        viewBox="0 0 24 24" 
                        width="20" 
                        height="20" 
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill={hasVoted ? "#FF2D55" : "none"}
                        stroke={hasVoted ? "#FF2D55" : "currentColor"}
                        aria-hidden="true"
                    >
                        <path d="M7 10v11H3V10h4zm0 0 5-8a3 3 0 0 1 1 3l-1 4h6a3 3 0 0 1 3 3l-1 6a3 3 0 0 1-3 3H7"/>
                    </svg>
                    <span>Still Happening · <b>{stillHappening}</b> {stillHappening === 1 ? 'like' : 'likes'}</span>
                </button>

                {userOwned && (
                    <div className="owner-actions">
                        <button
                            type="button"
                            className="btn secondary full-width"
                            onClick={openEditModal}
                            disabled={isDeleting}
                        >
                            Edit Report
                        </button>

                        <button
                            type="button"
                            className="btn-delete-report"
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={isDeleting}
                            aria-label="Delete Report"
                            title="Delete Report"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="18"
                                height="18"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6" />
                                <path d="M14 11v6" />
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                            <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                        </button>
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={showDeleteConfirm}
                title="Delete this report?"
                message="This will permanently remove your report from the live feed. This can't be undone."
                confirmLabel={isDeleting ? "Deleting..." : "Delete Report"}
                busy={isDeleting}
                onConfirm={handleDeleteReport}
                onCancel={() => setShowDeleteConfirm(false)}
            />

            <ConfirmDialog
                open={Boolean(notice)}
                tone={notice?.signIn ? "primary" : "danger"}
                icon={notice?.signIn ? "signin" : undefined}
                title={notice?.signIn ? "Sign in required" : notice?.title}
                message={
                    notice?.signIn
                        ? "Please sign in or create an account to vote on or manage reports."
                        : notice?.message
                }
                confirmLabel={notice?.signIn ? "Sign in" : "OK"}
                cancelLabel="Not now"
                hideCancel={!notice?.signIn}
                onConfirm={() => {
                    const goToSignIn = notice?.signIn;
                    setNotice(null);
                    if (goToSignIn) navigate("/log-in");
                }}
                onCancel={() => setNotice(null)}
            />

            <ConfirmDialog
                open={showUpdatedDialog}
                tone="primary"
                icon="success"
                title="Report updated"
                message="Your changes have been saved successfully."
                confirmLabel="Return to Live Feed"
                cancelLabel="Keep Editing"
                onConfirm={() => {
                    setShowUpdatedDialog(false);
                    setShowEditModal(false);
                }}
                onCancel={() => setShowUpdatedDialog(false)}
            />

            {/* Edit Report Modal */}
            {showEditModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Edit Report</h3>
                            <button type="button" className="modal-close-btn" onClick={() => setShowEditModal(false)}>&times;</button>
                        </div>

                        {modalError && <div className="error-banner">{modalError}</div>}

                        <form onSubmit={handleUpdateSubmit} className="modal-form">
                            <div className="form-group">
                                <label className="input-label">Title</label>
                                <input 
                                    className="form-input"
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-row-grid">
                                <div className="form-group">
                                    <label className="input-label">Line</label>
                                    <select 
                                        className="form-input form-select"
                                        value={editLine}
                                        onChange={handleLineEditChange}
                                        required
                                    >
                                        <option value="">Select a line</option>
                                        {lines.map((l) => (
                                            <option key={l._id} value={l._id}>
                                                {l.name} {l.number ? `(Line ${l.number})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="input-label">Station</label>
                                    <select 
                                        className="form-input form-select"
                                        value={editStation}
                                        onChange={(e) => setEditStation(e.target.value)}
                                        disabled={!editLine || loadingStations}
                                        required
                                    >
                                        <option value="">
                                            {!editLine 
                                                ? "Select a line first" 
                                                : loadingStations 
                                                    ? "Loading stations..." 
                                                    : "Select a station"}
                                        </option>
                                        {stations.map((s) => (
                                            <option key={s._id} value={s._id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="input-label">Description / What happened?</label>
                                <textarea 
                                    className="form-input form-textarea"
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="modal-actions-row">
                                <button type="button" className="btn secondary" onClick={() => setShowEditModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={isUpdating}>
                                    {isUpdating ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .report-card {
                    background-color: #FFFFFF;
                    border-radius: 16px;
                    padding: 16px;
                    margin: 0 auto 16px auto;
                    width: 100%;
                    max-width: 600px;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
                    box-sizing: border-box;
                }
                .report-content {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .report-line-badge {
                    background-color: #007AFF15;
                    color: #007AFF;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 14px;
                    align-self: flex-start;
                }
                .report-header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 8px;
                }
                .report-title {
                    font-size: 16px;
                    color: #1C1C1E;
                }
                .report-details {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    flex: 1;
                }
                .report-desc {
                    color: #3A3A3C;
                    margin: 6px 0;
                    font-size: 14px;
                    line-height: 1.4;
                }
                .report-station, .report-date {
                    color: #8E8E93;
                    font-size: 13px;
                    margin: 0;
                }
                .badge-active {
                    background-color: #FF3B3015;
                    color: #FF3B30;
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    white-space: nowrap;
                }
                .chip.yours {
                    background-color: #34C75915;
                    color: #34C759;
                    padding: 2px 8px;
                    border-radius: 6px;
                    font-size: 11px;
                    font-weight: 600;
                    display: inline-block;
                    width: fit-content;
                    margin-bottom: 4px;
                }
                .report-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-top: 14px;
                    border-top: 1px solid #E5E5EA;
                    padding-top: 12px;
                }
                .owner-actions {
                    display: flex;
                    gap: 8px;
                    width: 100%;
                }
                .btn-like {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    width: 100%;
                    padding: 10px 16px;
                    border-radius: 10px;
                    font-weight: 500;
                    font-size: 14px;
                    cursor: pointer;
                    background-color: #F2F2F7;
                    color: #1C1C1E;
                    border: 1px solid #E5E5EA;
                    transition: all 0.2s ease;
                }
                .btn-like:hover:not(:disabled) {
                    background-color: #E5E5EA;
                }
                .btn-like.voted {
                    background-color: #FF2D5515;
                    color: #FF2D55;
                    border-color: #FF2D5530;
                }
                .like-icon {
                    transition: transform 0.2s ease;
                }
                .btn-like:active .like-icon {
                    transform: scale(1.3);
                }
                .full-width {
                    width: 100%;
                    padding: 10px 16px;
                    border-radius: 10px;
                    font-weight: 500;
                    font-size: 14px;
                    cursor: pointer;
                    border: none;
                }
                .btn.secondary {
                    background-color: #E5E5EA;
                    color: #1C1C1E;
                    padding: 10px 16px;
                    border-radius: 10px;
                    font-weight: 500;
                    font-size: 14px;
                    border: none;
                    cursor: pointer;
                }
                .btn-delete-report {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    padding: 10px 14px;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 14px;
                    cursor: pointer;
                    background-color: #FF3B3014;
                    color: #FF3B30;
                    border: 1px solid #FF3B3035;
                    transition: background-color 0.2s ease, opacity 0.2s ease;
                    flex-shrink: 0;
                }
                .btn-delete-report:hover:not(:disabled) {
                    background-color: #FF3B3026;
                }
                .btn-delete-report:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                /* Modal Styling */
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
                    padding: 20px;
                }
                .modal-content {
                    background-color: #FFFFFF;
                    border-radius: 20px;
                    padding: 24px;
                    width: 100%;
                    max-width: 480px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                }
                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 16px;
                }
                .modal-header h3 {
                    margin: 0;
                    font-size: 18px;
                    color: #1C1C1E;
                }
                .modal-close-btn {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #8E8E93;
                }
                .modal-form {
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }
                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .input-label {
                    font-size: 13px;
                    font-weight: 600;
                    color: #3A3A3C;
                }
                .form-input {
                    padding: 10px 12px;
                    border-radius: 10px;
                    border: 1px solid #C7C7CC;
                    background-color: #F9F9F9;
                    font-size: 14px;
                    color: #1C1C1E;
                    outline: none;
                }
                .form-input:focus {
                    border-color: #007AFF;
                    background-color: #FFFFFF;
                }
                .form-select {
                    appearance: none;
                    background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238E8E93' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
                    background-repeat: no-repeat;
                    background-position: right 12px center;
                    background-size: 16px;
                    padding-right: 36px;
                }
                .form-row-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 14px;
                }
                .form-textarea {
                    min-height: 90px;
                    resize: vertical;
                    font-family: inherit;
                }
                .modal-actions-row {
                    display: flex;
                    gap: 10px;
                    margin-top: 8px;
                }
                .modal-actions-row button {
                    flex: 1;
                }
                .submit-btn {
                    padding: 10px 16px;
                    border-radius: 10px;
                    background-color: #007AFF;
                    color: #FFFFFF;
                    border: none;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                }
                .submit-btn:hover:not(:disabled) {
                    background-color: #005ec4;
                }
                .error-banner {
                    padding: 10px;
                    background-color: rgba(255, 59, 48, 0.1);
                    color: #FF3B30;
                    border-radius: 8px;
                    font-size: 13px;
                    margin-bottom: 12px;
                }
                @media (min-width: 768px) {
                    .report-card { padding: 20px; }
                    .report-content { flex-direction: row; align-items: flex-start; gap: 20px; }
                    .report-line-badge { min-width: 70px; text-align: center; }
                    .report-actions { flex-direction: row; justify-content: flex-end; align-items: center; }
                    .owner-actions { width: auto; }
                    .btn-like, .full-width { width: auto; min-width: 150px; }
                    .form-row-grid { grid-template-columns: 1fr 1fr; }
                }
            `}</style>
        </div>
    );
}