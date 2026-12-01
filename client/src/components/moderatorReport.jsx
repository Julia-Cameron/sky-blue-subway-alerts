import { useState } from "react";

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

    const displayDescription =
        description ?? safeReport.description ?? "No description provided.";

    const isAlreadyResolved =
        safeReport.status === "Resolved" || safeReport.resolved === true;

    const [resolved, setResolved] = useState(isAlreadyResolved ? "Resolved" : "Active");
    const [color, setColor] = useState(isAlreadyResolved ? "ok" : "bad");
    const [visible, setVisible] = useState(true);
    const [lineColor, setLineColor] = useState(isAlreadyResolved ? "line done" : "line");
    const [busy, setBusy] = useState(false);

    async function handleResolved() {
        if (busy || resolved === "Resolved") return;
        setBusy(true);

        try {
            if (onResolveReport && reportId) {
                await onResolveReport(reportId);
            }
            setResolved("Resolved");
            setColor("ok");
            setLineColor("line done");
        } catch (err) {
            alert(err.message || "Failed to mark report as resolved.");
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete() {
        if (busy) return;
        const decision = confirm("Are you sure you want to delete this report?");
        if (!decision) return;

        setBusy(true);
        try {
            if (onDeleteReport && reportId) {
                await onDeleteReport(reportId);
            }
            setVisible(false);
        } catch (err) {
            alert(err.message || "Failed to delete report.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mod-report-wrapper">
            {visible ? (
                <div className="card mod-report-card">
                    <div className="mod-report-row">
                        <div className={`${lineColor} mod-report-line`}>{displayLine}</div>
                        <div className="mod-report-body">
                            <b>{displayStation}</b>
                            <p>{displayDescription}</p>
                        </div>
                        <span className={`chip ${color} mod-report-chip`}>{resolved}</span>
                    </div>
                    <button
                        className="btn primary mod-report-btn"
                        style={{ marginBottom: '8px' }}
                        onClick={handleResolved}
                        disabled={busy || resolved === "Resolved"}
                    >
                        {resolved === "Resolved" ? "Resolved" : "Mark Resolved"}
                    </button>
                    <button
                        className="btn delete mod-report-btn"
                        onClick={handleDelete}
                        disabled={busy}
                    >
                        Delete Report
                    </button>
                </div>
            ) : null}

            <style>{`
                .mod-report-wrapper,
                .mod-report-wrapper * {
                    box-sizing: border-box;
                }
                .mod-report-wrapper {
                    padding: 0 16px;
                    width: 100%;
                }
                .mod-report-card {
                    width: 100%;
                    max-width: 720px;
                    margin: 0 auto 16px auto;
                }
                .mod-report-row {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 12px;
                    width: 100%;
                    margin-bottom: 12px;
                }
                .mod-report-line {
                    flex-shrink: 0;
                    margin-right: 0;
                }
                .mod-report-body {
                    flex: 1 1 200px;
                    min-width: 0;
                    align-self: center;
                    overflow-wrap: break-word;
                }
                .mod-report-body p {
                    margin: 4px 0 0 0;
                }
                .mod-report-chip {
                    height: fit-content;
                    margin-top: 0;
                    margin-left: auto;
                    flex-shrink: 0;
                }
                .mod-report-btn {
                    display: block;
                    width: 100%;
                }
                @media (min-width: 768px) {
                    .mod-report-card {
                        width: 50vw;
                        min-width: 520px;
                        max-width: 800px;
                    }
                    .mod-report-row {
                        flex-wrap: nowrap;
                        gap: 24px;
                    }
                    .mod-report-line {
                        margin-right: 24px;
                    }
                }
            `}</style>
        </div>
    );
}