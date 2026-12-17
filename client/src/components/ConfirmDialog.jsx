import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

// Reusable confirmation window, styled like the "Report Submitted!" modal.
// tone="danger" (red, for delete / sign-out) or tone="primary" (blue).
export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    tone = "danger",
    icon,
    hideCancel = false, // single-button notice instead of a confirmation
    busy = false,
    onConfirm,
    onCancel,
}) {
    const cancelRef = useRef(null);
    const confirmRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;

        (cancelRef.current || confirmRef.current)?.focus();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(e) {
            if (e.key === "Escape" && !busy) onCancel?.();
        }
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, busy, onCancel]);

    if (!open) return null;

    const isDanger = tone === "danger";

    return createPortal(
        <div
            className="confirm-overlay"
            onClick={() => !busy && onCancel?.()}
        >
            <div
                className="confirm-card"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                aria-describedby="confirm-message"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`confirm-icon ${isDanger ? "is-danger" : icon === "success" ? "is-success" : "is-primary"}`}>
                    {isDanger ? (
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FF3B30" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                    ) : icon === "signout" ? (
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    ) : icon === "success" ? (
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#34C759" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    ) : icon === "signin" ? (
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                            <polyline points="10 17 15 12 10 7" />
                            <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                    ) : (
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="16" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12.01" y2="8" />
                        </svg>
                    )}
                </div>
                <h3 id="confirm-title" className="confirm-heading">{title}</h3>
                <p id="confirm-message" className="confirm-text">{message}</p>
                <div className="confirm-actions">
                    <button
                        type="button"
                        ref={confirmRef}
                        className={`confirm-btn ${isDanger ? "confirm-btn-danger" : "confirm-btn-primary"}`}
                        onClick={onConfirm}
                        disabled={busy}
                    >
                        {confirmLabel}
                    </button>
                    {!hideCancel && (
                        <button
                            type="button"
                            ref={cancelRef}
                            className="confirm-btn confirm-btn-cancel"
                            onClick={onCancel}
                            disabled={busy}
                        >
                            {cancelLabel}
                        </button>
                    )}
                </div>
            </div>

            <style>{`
                .confirm-overlay {
                    position: fixed;
                    inset: 0;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 3000;
                    padding: 20px;
                    animation: confirmFadeIn 0.2s ease-out;
                }
                .confirm-card {
                    background-color: #FFFFFF;
                    border-radius: 20px;
                    padding: 32px 24px 24px;
                    width: 100%;
                    max-width: 380px;
                    max-height: 100%;
                    overflow-y: auto;
                    text-align: center;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
                    animation: confirmScaleUp 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .confirm-icon {
                    width: 64px;
                    height: 64px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 16px auto;
                }
                .confirm-icon.is-danger { background-color: rgba(255, 59, 48, 0.12); }
                .confirm-icon.is-primary { background-color: rgba(0, 122, 255, 0.12); }
                .confirm-icon.is-success { background-color: rgba(52, 199, 89, 0.12); }
                .confirm-heading {
                    margin: 0 0 8px 0;
                    font-size: 20px;
                    font-weight: 700;
                    color: #1C1C1E;
                }
                .confirm-text {
                    color: #8E8E93;
                    font-size: 14px;
                    line-height: 1.4;
                    margin: 0 0 24px 0;
                }
                .confirm-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .confirm-btn {
                    width: 100%;
                    min-height: 44px;
                    padding: 12px;
                    border-radius: 12px;
                    border: none;
                    font-size: 15px;
                    font-weight: 600;
                    font-family: inherit;
                    cursor: pointer;
                    transition: background-color 0.2s ease, opacity 0.2s ease;
                }
                .confirm-btn:disabled { opacity: 0.6; cursor: not-allowed; }
                .confirm-btn-danger { background-color: #FF3B30; color: #FFFFFF; }
                .confirm-btn-danger:hover:not(:disabled) { background-color: #d92c22; }
                .confirm-btn-primary { background-color: #007AFF; color: #FFFFFF; }
                .confirm-btn-primary:hover:not(:disabled) { background-color: #005ec4; }
                .confirm-btn-cancel { background-color: #F2F2F7; color: #1C1C1E; }
                .confirm-btn-cancel:hover:not(:disabled) { background-color: #E5E5EA; }
                @keyframes confirmFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes confirmScaleUp {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>,
        document.body
    );
}
