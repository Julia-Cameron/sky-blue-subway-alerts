import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Report from "../components/Report";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { isAuthenticated } from "../services/authServices";
import { fetchReports, updateReport } from "../services/reportServices";

async function deleteReportRequest(reportId) {
    const token = localStorage.getItem("token");
    const response = await fetch(`/api/reports/${reportId}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });

    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to delete report (${response.status})`);
    }
}

export default function LiveFeed() {
    const navigate = useNavigate();
    const location = useLocation();

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showSignInDialog, setShowSignInDialog] = useState(false);
    const [bannerDismissed, setBannerDismissed] = useState(false);

    const routeBanner = location.state?.authBanner;
    const activeSigninPrompt = !bannerDismissed ? (routeBanner || null) : null;

    useEffect(() => {
        if (routeBanner) {
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [routeBanner, location.pathname, navigate]);

    useEffect(() => {
        let isMounted = true;

        async function loadReports() {
            try {
                const data = await fetchReports();
                const reportsArray = data.reports || data.data || data;
                if (isMounted) {
                    setReports(Array.isArray(reportsArray) ? reportsArray : []);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Failed to load reports");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadReports();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleAddReportClick = (e) => {
        e.preventDefault();
        if (isAuthenticated()) {
            navigate("/create-report");
            return;
        }
        setShowSignInDialog(true);
    };

    const handleDismissPrompt = () => {
        setBannerDismissed(true);
    };

    const handleReportUpdated = async (reportId, updatedData) => {
        const result = await updateReport(reportId, updatedData);
        // Prefer the server's populated report so line/station show names, not raw ids
        const savedReport = result?.report;
        setReports((prevReports) =>
            prevReports.map((rep) =>
                rep._id === reportId ? { ...rep, ...updatedData, ...savedReport } : rep
            )
        );
    };

    const handleReportDeleted = async (reportId) => {
        await deleteReportRequest(reportId);
        setReports((prevReports) =>
            prevReports.filter((rep) => (rep._id || rep.id) !== reportId)
        );
    };

    return (
        <div style={{ position: "relative", minHeight: "100vh", animation: "fadeIn 0.3s ease-out" }}>
            <div style={{ maxWidth: "600px", margin: "0 auto", paddingTop: "24px" }}>
                {activeSigninPrompt && (
                    <div
                        role="alert"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "12px",
                            padding: "12px 16px",
                            marginBottom: "14px",
                            borderRadius: "12px",
                            backgroundColor: "#007AFF14",
                            border: "1px solid #007AFF40",
                            color: "#0051A8",
                            fontSize: "14px",
                            fontWeight: "600",
                        }}
                    >
                        <span>{activeSigninPrompt}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <Link
                                to="/log-in"
                                style={{
                                    color: "#007AFF",
                                    fontWeight: "700",
                                    textDecoration: "underline",
                                }}
                            >
                                Sign in
                            </Link>
                            <button
                                type="button"
                                aria-label="Dismiss message"
                                onClick={handleDismissPrompt}
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "inherit",
                                    fontSize: "16px",
                                    lineHeight: 1,
                                    cursor: "pointer",
                                    padding: "0 4px",
                                }}
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {loading && (
                    <div style={{ textAlign: "center", padding: "60px 0" }}>
                        <span
                            style={{
                                width: "30px",
                                height: "30px",
                                border: "3px solid #007AFF",
                                borderTop: "3px solid transparent",
                                borderRadius: "50%",
                                display: "inline-block",
                                animation: "spin 0.8s linear infinite",
                            }}
                        />
                        <p style={{ color: "#8E8E93", marginTop: "12px", fontSize: "15px", fontWeight: "500" }}>
                            Loading live reports...
                        </p>
                    </div>
                )}

                {error && (
                    <div
                        style={{
                            padding: "14px 16px",
                            backgroundColor: "#FF3B3015",
                            color: "#FF3B30",
                            borderRadius: "12px",
                            textAlign: "center",
                            fontSize: "14px",
                            fontWeight: "500",
                            margin: "16px 0",
                            border: "1px solid #FF3B3030",
                        }}
                    >
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    reports.length === 0 ? (
                        <div
                            style={{
                                backgroundColor: "#FFFFFF",
                                borderRadius: "16px",
                                padding: "40px 24px",
                                textAlign: "center",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                            }}
                        >
                            <p style={{ color: "#8E8E93", margin: 0, fontSize: "15px", fontWeight: "500" }}>
                                No active transit delays reported.
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                            {reports.map((report) => {
                                const reportKey = report._id || report.id;
                                const ownerId =
                                    report.createdBy || report.userId || report.user || report.author;

                                return (
                                    <Report
                                        key={reportKey}
                                        id={reportKey}
                                        title={report.title}
                                        description={report.description}
                                        lineNumber={report.line}
                                        lineStation={report.station}
                                        date={report.createdAt}
                                        confirmedCount={report.votes || 0}
                                        voters={report.voters}
                                        userOwnsThis={report.userOwnsThis}
                                        createdBy={ownerId}
                                        onReportUpdated={handleReportUpdated}
                                        onReportDeleted={handleReportDeleted}
                                    />
                                );
                            })}
                        </div>
                    )
                )}
            </div>

            {/* Floating Action Button */}
            <Link
                to="/create-report"
                onClick={handleAddReportClick}
                className="floating-action-btn"
            >
                +
            </Link>

            <ConfirmDialog
                open={showSignInDialog}
                tone="primary"
                icon="signin"
                title="Sign in required"
                message="Please sign in or create an account to create a report."
                confirmLabel="Sign in"
                cancelLabel="Not now"
                onConfirm={() => {
                    setShowSignInDialog(false);
                    navigate("/log-in");
                }}
                onCancel={() => setShowSignInDialog(false)}
            />

            <style>{`
                .floating-action-btn {
                    position: fixed;
                    bottom: 95px;
                    right: 24px;
                    width: 56px;
                    height: 56px;
                    border-radius: 50%;
                    background-color: #007AFF;
                    color: #FFFFFF;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 6px 20px rgba(0, 122, 255, 0.45);
                    text-decoration: none;
                    font-size: 30px;
                    font-weight: 300;
                    z-index: 20;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                @media (min-width: 768px) {
                    .floating-action-btn {
                        bottom: 36px;
                        right: 36px;
                    }
                }
            `}</style>
        </div>
    );
}