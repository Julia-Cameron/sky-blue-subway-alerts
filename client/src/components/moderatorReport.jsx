import { useState } from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";

export default function ModeratorReport({
    report,
    line,
    station,
    description,
    onResolveReport,
    onDeleteReport,
}) {
    const safeReport = report && typeof report === "object" ? report : {};
    const reportId = safeReport._id || safeReport.id;

    // Extract display values from the database report object (with fallback to direct props)
    const displayLine =
        line ??
        (typeof safeReport.line === "object"
            ? safeReport.line?.name || safeReport.line?.number || "Line"
            : safeReport.line || "Line");

    const displayStation =
        station ??
        (typeof safeReport.station === "object"
            ? safeReport.station?.name || "Station"
            : safeReport.station || "Station");

    const displayTitle =
        safeReport.title && String(safeReport.title).trim() !== ""
            ? safeReport.title
            : null;

    const displayDescription =
        description ?? safeReport.description ?? "No description provided.";

    const isAlreadyResolved =
        safeReport.status === "Resolved" || safeReport.resolved === true;

    const [resolved, setResolved] = useState(isAlreadyResolved ? "Resolved" : "Active");
    const [visible, setVisible] = useState(true);
    const [busy, setBusy] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null); // "resolve" | "delete" | null
    const [errorMessage, setErrorMessage] = useState("");

    const isResolved = resolved === "Resolved";

    async function handleResolved() {
        if (busy || isResolved) return;
        setBusy(true);

        try {
            if (onResolveReport && reportId) {
                await onResolveReport(reportId);
            }
            setResolved("Resolved");
        } catch (err) {
            setErrorMessage(err.message || "Failed to mark report as resolved.");
        } finally {
            setBusy(false);
            setConfirmAction(null);
        }
    }

    async function handleDelete() {
        if (busy) return;

        setBusy(true);
        try {
            if (onDeleteReport && reportId) {
                await onDeleteReport(reportId);
            }
            setVisible(false);
        } catch (err) {
            setErrorMessage(err.message || "Failed to delete report.");
        } finally {
            setBusy(false);
            setConfirmAction(null);
        }
    }

    if (!visible) return null;

    return (
        <div className="mod-card-wrap">
            <article className={`mod-card ${isResolved ? "is-resolved" : ""}`}>
                <div className="mod-card-top">
                    <div className="mod-card-identity">
                        <span className={`mod-line-badge ${isResolved ? "is-done" : ""}`}>
                            {displayLine}
                        </span>
                        <div className="mod-station-group">
                            <span className="mod-station-label">Station</span>
                            <h3 className="mod-station-name">{displayStation}</h3>
                        </div>
                    </div>

                    <span className={`mod-status-pill ${isResolved ? "resolved" : "active"}`}>
                        <span className="mod-status-dot" aria-hidden="true" />
                        {resolved}
                    </span>
                </div>

                <div className="mod-card-body">
                    {displayTitle && <div className="mod-report-title">{displayTitle}</div>}
                    <p className="mod-report-desc">{displayDescription}</p>
                </div>

                <div className="mod-card-footer">
                    <span className="mod-meta-hint">
                        {reportId ? `ID #${String(reportId).slice(-6)}` : "Moderation item"}
                    </span>

                    <div className="mod-actions">
                        <button
                            type="button"
                            className={`mod-btn resolve ${isResolved ? "done" : ""}`}
                            onClick={() => setConfirmAction("resolve")}
                            disabled={busy || isResolved}
                        >
                            {isResolved ? "Resolved" : busy ? "Updating..." : "Mark Resolved"}
                        </button>

                        <button
                            type="button"
                            className="mod-btn delete-action"
                            onClick={() => setConfirmAction("delete")}
                            disabled={busy}
                        >
                            {busy && !isResolved ? "Deleting..." : "Delete Report"}
                        </button>
                    </div>
                </div>
            </article>

            <ConfirmDialog
                open={Boolean(errorMessage)}
                title="Something went wrong"
                message={errorMessage}
                confirmLabel="OK"
                hideCancel
                onConfirm={() => setErrorMessage("")}
                onCancel={() => setErrorMessage("")}
            />
            <ConfirmDialog
                open={confirmAction === "delete"}
                title="Delete this report?"
                message="This will permanently remove the report from the live feed. This can't be undone."
                confirmLabel={busy ? "Deleting..." : "Delete Report"}
                busy={busy}
                onConfirm={handleDelete}
                onCancel={() => setConfirmAction(null)}
            />
            <ConfirmDialog
                open={confirmAction === "resolve"}
                tone="primary"
                title="Mark as resolved?"
                message="The report will be marked Resolved and removed from the live feed."
                confirmLabel={busy ? "Updating..." : "Mark Resolved"}
                busy={busy}
                onConfirm={handleResolved}
                onCancel={() => setConfirmAction(null)}
            />

            <style>{`
                .mod-card-wrap,
                .mod-card-wrap * {
                    box-sizing: border-box;
                }

                .mod-card-wrap {
                    width: 100%;
                    padding: 0 16px;
                    margin-bottom: 14px;
                }

                .mod-card {
                    width: 100%;
                    max-width: 720px;
                    margin: 0 auto;
                    background: #ffffff;
                    border: 1px solid #d4e4f7;
                    border-radius: 20px;
                    padding: 20px 22px;
                    box-shadow: 0 6px 20px rgba(11, 37, 69, 0.05);
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                    transition: border-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
                }

                .mod-card:hover {
                    border-color: #b7d4f5;
                    box-shadow: 0 10px 26px rgba(11, 37, 69, 0.08);
                }

                .mod-card.is-resolved {
                    background: #f9fbfe;
                    border-color: #dce7f3;
                }

                .mod-card-top {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                .mod-card-identity {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    min-width: 0;
                }

                .mod-line-badge {
                    min-width: 44px;
                    height: 44px;
                    padding: 0 12px;
                    border-radius: 14px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-family: var(--font-head, inherit);
                    font-weight: 800;
                    font-size: 0.95rem;
                    color: #ffffff;
                    background: linear-gradient(135deg, #1e90ff, #5b8cff);
                    box-shadow: 0 4px 12px rgba(30, 144, 255, 0.24);
                    flex-shrink: 0;
                }

                .mod-line-badge.is-done {
                    background: #cbd8e8;
                    color: #4a607a;
                    box-shadow: none;
                }

                .mod-station-group {
                    min-width: 0;
                }

                .mod-station-label {
                    display: block;
                    font-size: 0.7rem;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: #5c7391;
                }

                .mod-station-name {
                    margin: 2px 0 0;
                    font-size: 1.08rem;
                    font-weight: 800;
                    color: #0b2545;
                    overflow-wrap: anywhere;
                }

                .mod-status-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 5px 12px;
                    border-radius: 999px;
                    font-size: 0.78rem;
                    font-weight: 700;
                    flex-shrink: 0;
                }

                .mod-status-pill.active {
                    background: rgba(247, 103, 7, 0.12);
                    color: #d95300;
                    border: 1px solid rgba(247, 103, 7, 0.25);
                }

                .mod-status-pill.resolved {
                    background: rgba(18, 184, 134, 0.14);
                    color: #0d8a63;
                    border: 1px solid rgba(18, 184, 134, 0.28);
                }

                .mod-status-dot {
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: currentColor;
                }

                .mod-card-body {
                    padding: 12px 14px;
                    border-radius: 14px;
                    background: #f4f8ff;
                    border: 1px solid #e6effa;
                }

                .mod-card.is-resolved .mod-card-body {
                    background: #f1f5f9;
                    border-color: #e2e8f0;
                }

                .mod-report-title {
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #0b2545;
                    margin-bottom: 4px;
                }

                .mod-report-desc {
                    margin: 0;
                    font-size: 0.92rem;
                    line-height: 1.5;
                    color: #243b57;
                    overflow-wrap: anywhere;
                }

                .mod-card-footer {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    padding-top: 4px;
                    border-top: 1px solid #edf3fa;
                    flex-wrap: wrap;
                }

                .mod-meta-hint {
                    font-size: 0.78rem;
                    font-weight: 600;
                    color: #6b829e;
                }

                .mod-actions {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-left: auto;
                }

                .mod-btn {
                    padding: 9px 16px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 700;
                    cursor: pointer;
                    border: 1.5px solid transparent;
                    transition: transform 0.15s ease, background-color 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
                    white-space: nowrap;
                }

                .mod-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }

                .mod-btn.resolve {
                    background: linear-gradient(135deg, #1e90ff, #5b8cff);
                    color: #ffffff;
                    box-shadow: 0 4px 12px rgba(30, 144, 255, 0.24);
                }

                .mod-btn.resolve:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 6px 16px rgba(30, 144, 255, 0.34);
                }

                .mod-btn.resolve.done {
                    background: #e3f7f0;
                    color: #0d8a63;
                    border-color: #b7ebd9;
                    box-shadow: none;
                }

                .mod-btn.delete-action {
                    background: #fff5f5;
                    color: #d92d20;
                    border-color: #fecaca;
                }

                .mod-btn.delete-action:hover:not(:disabled) {
                    background: #fee2e2;
                    border-color: #fca5a5;
                }

                @media (max-width: 600px) {
                    .mod-card {
                        padding: 16px;
                        border-radius: 16px;
                    }

                    .mod-card-footer {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .mod-actions {
                        margin-left: 0;
                        flex-direction: column-reverse;
                        width: 100%;
                    }

                    .mod-btn {
                        width: 100%;
                        text-align: center;
                    }
                }
            `}</style>
        </div>
    );
}