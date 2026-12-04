import { useEffect, useState } from "react";
import ModeratorReport from "../components/moderatorReport";
import { fetchReports, resolveReport } from "../services/reportServices";

export default function ModeratorView() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function loadReportsFromDb() {
            try {
                setLoading(true);
                setError("");

                const data = await fetchReports();
                const list = Array.isArray(data)
                    ? data
                    : data.reports || data.data || [];

                if (isMounted) {
                    setReports(Array.isArray(list) ? list : []);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Failed to load reports from database.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadReportsFromDb();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleResolveReport = async (reportId) => {
        await resolveReport(reportId);
        setReports((prev) =>
            prev.map((item) =>
                (item._id || item.id) === reportId
                    ? { ...item, status: "Resolved", resolved: true }
                    : item
            )
        );
    };

    const handleDeleteReport = async (reportId) => {
        const token = localStorage.getItem("token");
        const response = await fetch(`/api/reports/${reportId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || "Failed to delete report.");
        }

        setReports((prev) =>
            prev.filter((item) => (item._id || item.id) !== reportId)
        );
    };

    return (
        <div className="mod-view-wrapper">
            <br />

            <div className="mod-view-header">
                <h2>Moderator Tools</h2>
                <p>Account access confirmed. Review reports and update their status.</p>
            </div>

            {loading && (
                <p className="mod-view-status">Loading reports from database...</p>
            )}

            {error && (
                <p className="mod-view-status mod-view-error">{error}</p>
            )}

            {!loading && !error && reports.length === 0 && (
                <p className="mod-view-status">No reports found in the database.</p>
            )}

            {!loading && !error && (
                <div className="mod-view-list">
                    {reports
                        .filter((report) => report && (report._id || report.id))
                        .map((report) => (
                            <ModeratorReport
                                key={report._id || report.id}
                                report={report}
                                onResolveReport={handleResolveReport}
                                onDeleteReport={handleDeleteReport}
                            />
                        ))}
                </div>
            )}

            <style>{`
                .mod-view-wrapper,
                .mod-view-wrapper * {
                    box-sizing: border-box;
                }
                .mod-view-wrapper {
                    width: 100%;
                    max-width: 100%;
                    padding-bottom: 32px;
                }
                .mod-view-header {
                    width: 100%;
                    max-width: 720px;
                    margin: 0 auto 20px auto;
                    padding: 0 16px;
                    text-align: center;
                }
                .mod-view-header h2 {
                    margin: 0 0 8px 0;
                    font-size: clamp(1.35rem, 3.5vw, 1.85rem);
                    line-height: 1.25;
                }
                .mod-view-header p {
                    margin: 0;
                    font-size: clamp(0.9rem, 2.2vw, 1rem);
                    line-height: 1.45;
                }
                .mod-view-status {
                    text-align: center;
                    padding: 12px 16px;
                    margin: 0 auto;
                    max-width: 640px;
                    overflow-wrap: anywhere;
                }
                .mod-view-error {
                    color: #c62828;
                }
                .mod-view-list {
                    display: flex;
                    flex-direction: column;
                    width: 100%;
                }
            `}</style>
        </div>
    );
}