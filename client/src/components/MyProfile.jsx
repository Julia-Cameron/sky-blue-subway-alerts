import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, updateStoredUser, logoutUser } from '../services/authServices';
import { updateProfile, deleteUserAccount } from '../services/userServices';
import ConfirmDialog from './ConfirmDialog.jsx';

function ProfileModalContent({ user, onClose }) {
    const navigate = useNavigate();

    const [name, setName] = useState(user.name || '');
    const [email, setEmail] = useState(user.email || '');

    const [isSaving, setIsSaving] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [showSavedDialog, setShowSavedDialog] = useState(false);

    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeletingSubmit, setIsDeletingSubmit] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !document.querySelector('.confirm-overlay')) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = 'auto';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const hasChanges = trimmedName !== (user.name || '') || trimmedEmail !== (user.email || '');

    const initials = (user.name || user.email || 'U')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    async function handleConfirmEdits(e) {
        e.preventDefault();
        if (!hasChanges || isSaving) return;

        setIsSaving(true);
        setProfileError('');

        try {
            const payload = { name: trimmedName, email: trimmedEmail };
            const updatedResponse = await updateProfile(payload);
            const updatedUserData = updatedResponse?.user || updatedResponse || payload;

            updateStoredUser(updatedUserData);
            setShowSavedDialog(true);
        } catch (err) {
            setProfileError(err.message || 'Could not update profile.');
        } finally {
            setIsSaving(false);
        }
    }

    async function handleConfirmDelete() {
        if (!deletePassword.trim()) {
            setDeleteError('Please enter your password to confirm.');
            return;
        }
        if (isDeletingSubmit) return;

        setIsDeletingSubmit(true);
        setDeleteError('');

        try {
            await deleteUserAccount(deletePassword);
            await logoutUser();
            onClose();
            navigate('/create-account', { state: { accountDeleted: true } });
        } catch (err) {
            setDeleteError(err.message || 'Incorrect password or unable to delete account.');
        } finally {
            setIsDeletingSubmit(false);
        }
    }

    function handleCancelDelete() {
        setIsDeleting(false);
        setDeletePassword('');
        setDeleteError('');
    }

    return (
        <div className="profile-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
            <div className="profile-modal-card" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="profile-modal-header">
                    <div className="profile-identity">
                        <div className="profile-avatar" aria-hidden="true">
                            {initials}
                        </div>
                        <div className="profile-identity-text">
                            <h2 id="profile-modal-title">Account Settings</h2>
                            <p>{user.email}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="profile-close-btn"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        &times;
                    </button>
                </div>

                {/* Profile Edit Form */}
                <form className="profile-modal-form" onSubmit={handleConfirmEdits}>
                    <div className="profile-field">
                        <label htmlFor="profile-name">Full Name</label>
                        <input
                            type="text"
                            id="profile-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-email">Email Address</label>
                        <input
                            type="email"
                            id="profile-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    {profileError && (
                        <div className="profile-alert error" role="alert">
                            {profileError}
                        </div>
                    )}

                    <div className="profile-form-actions">
                        <button
                            type="button"
                            className="profile-btn secondary"
                            onClick={onClose}
                            disabled={isSaving}
                        >
                            Close
                        </button>
                        <button
                            type="submit"
                            className="profile-btn primary"
                            disabled={!hasChanges || isSaving}
                        >
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>

                {/* Danger Zone */}
                <div className="profile-danger-zone">
                    <div className="danger-header">
                        <h3>Danger Zone</h3>
                        <p>Permanently remove your account and all associated data.</p>
                    </div>

                    {!isDeleting ? (
                        <button
                            type="button"
                            className="profile-btn danger-outline"
                            onClick={() => {
                                setIsDeleting(true);
                                setDeleteError('');
                            }}
                        >
                            Delete Account
                        </button>
                    ) : (
                        <div className="danger-confirm-box">
                            <label htmlFor="delete-password">
                                Confirm your password to permanently delete your account
                            </label>
                            <input
                                type="password"
                                id="delete-password"
                                value={deletePassword}
                                onChange={(e) => setDeletePassword(e.target.value)}
                                placeholder="Enter your password"
                                autoFocus
                            />

                            {deleteError && (
                                <div className="profile-alert error" role="alert">
                                    {deleteError}
                                </div>
                            )}

                            <div className="danger-actions">
                                <button
                                    type="button"
                                    className="profile-btn secondary"
                                    disabled={isDeletingSubmit}
                                    onClick={handleCancelDelete}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="profile-btn danger-solid"
                                    disabled={isDeletingSubmit}
                                    onClick={handleConfirmDelete}
                                >
                                    {isDeletingSubmit ? 'Deleting...' : 'Confirm Delete'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={showSavedDialog}
                tone="primary"
                icon="success"
                title="Profile updated"
                message="Your account information has been saved successfully."
                confirmLabel="Go back"
                cancelLabel="Keep editing"
                onConfirm={() => {
                    setShowSavedDialog(false);
                    onClose();
                }}
                onCancel={() => setShowSavedDialog(false)}
            />

            <style>{`
                .profile-modal-backdrop,
                .profile-modal-backdrop * {
                    box-sizing: border-box;
                }

                .profile-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    background: rgba(11, 37, 69, 0.55);
                    backdrop-filter: blur(4px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    overflow-y: auto;
                    animation: profileFadeIn 0.18s ease-out;
                }

                .profile-modal-card {
                    width: min(520px, 100%);
                    background: #ffffff;
                    border-radius: 24px;
                    padding: 28px;
                    box-shadow: 0 24px 60px rgba(11, 37, 69, 0.22);
                    border: 1px solid #d4e4f7;
                    color: #0b2545;
                    animation: profileSlideUp 0.2s ease-out;
                }

                .profile-modal-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                    padding-bottom: 20px;
                    border-bottom: 1px solid #e6effa;
                }

                .profile-identity {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-width: 0;
                }

                .profile-avatar {
                    width: 48px;
                    height: 48px;
                    border-radius: 16px;
                    background: linear-gradient(135deg, #1e90ff, #5b8cff);
                    color: #ffffff;
                    font-family: var(--font-head, inherit);
                    font-weight: 800;
                    font-size: 1.05rem;
                    display: grid;
                    place-items: center;
                    flex-shrink: 0;
                    box-shadow: 0 6px 16px rgba(30, 144, 255, 0.28);
                }

                .profile-identity-text {
                    min-width: 0;
                }

                .profile-identity-text h2 {
                    margin: 0;
                    font-size: 1.35rem;
                    font-weight: 800;
                    color: #0b2545;
                    line-height: 1.2;
                }

                .profile-identity-text p {
                    margin: 3px 0 0;
                    font-size: 0.875rem;
                    color: #5c7391;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .profile-close-btn {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    border: 1px solid #d4e4f7;
                    background: #f4f8ff;
                    color: #5c7391;
                    font-size: 1.35rem;
                    line-height: 1;
                    display: grid;
                    place-items: center;
                    cursor: pointer;
                    flex-shrink: 0;
                    transition: background-color 0.15s ease, color 0.15s ease;
                }

                .profile-close-btn:hover {
                    background: #e6effa;
                    color: #0b2545;
                }

                .profile-modal-form {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    margin-top: 20px;
                }

                .profile-field {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .profile-field label {
                    font-size: 0.85rem;
                    font-weight: 700;
                    color: #0b2545;
                }

                .profile-field input,
                .danger-confirm-box input {
                    width: 100%;
                    padding: 12px 14px;
                    border-radius: 14px;
                    border: 1.5px solid #d4e4f7;
                    background: #f6faff;
                    font-size: 0.95rem;
                    color: #0b2545;
                    transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
                }

                .profile-field input:focus,
                .danger-confirm-box input:focus {
                    outline: none;
                    border-color: #1e90ff;
                    background: #ffffff;
                    box-shadow: 0 0 0 4px rgba(30, 144, 255, 0.16);
                }

                .profile-alert {
                    padding: 10px 14px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .profile-alert.error {
                    background: rgba(255, 59, 48, 0.1);
                    color: #d92d20;
                    border: 1px solid rgba(255, 59, 48, 0.22);
                }

                .profile-alert.success {
                    background: rgba(18, 184, 134, 0.12);
                    color: #0e9f6e;
                    border: 1px solid rgba(18, 184, 134, 0.25);
                }

                .profile-form-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 4px;
                }

                .profile-btn {
                    padding: 11px 18px;
                    border-radius: 14px;
                    font-size: 0.9rem;
                    font-weight: 700;
                    cursor: pointer;
                    border: 1.5px solid transparent;
                    transition: transform 0.15s ease, box-shadow 0.18s ease, background-color 0.18s ease, opacity 0.18s ease;
                }

                .profile-btn:disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }

                .profile-btn.primary {
                    background: linear-gradient(135deg, #1e90ff, #5b8cff);
                    color: #ffffff;
                    box-shadow: 0 6px 16px rgba(30, 144, 255, 0.26);
                }

                .profile-btn.primary:hover:not(:disabled) {
                    transform: translateY(-1px);
                    box-shadow: 0 10px 22px rgba(30, 144, 255, 0.34);
                }

                .profile-btn.secondary {
                    background: #eef6ff;
                    color: #0b2545;
                    border-color: #d4e4f7;
                }

                .profile-btn.secondary:hover:not(:disabled) {
                    background: #e1eefc;
                }

                .profile-danger-zone {
                    margin-top: 24px;
                    padding: 18px;
                    border-radius: 18px;
                    background: #fff7f7;
                    border: 1px solid #ffd6d6;
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }

                .danger-header h3 {
                    margin: 0;
                    font-size: 0.95rem;
                    font-weight: 800;
                    color: #b42318;
                }

                .danger-header p {
                    margin: 4px 0 0;
                    font-size: 0.825rem;
                    color: #7a271a;
                }

                .profile-btn.danger-outline {
                    align-self: flex-start;
                    background: #ffffff;
                    color: #d92d20;
                    border-color: #fda29b;
                }

                .profile-btn.danger-outline:hover:not(:disabled) {
                    background: #fef3f2;
                }

                .danger-confirm-box {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                .danger-confirm-box label {
                    font-size: 0.825rem;
                    font-weight: 700;
                    color: #912018;
                }

                .danger-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 4px;
                }

                .profile-btn.danger-solid {
                    background: #d92d20;
                    color: #ffffff;
                }

                .profile-btn.danger-solid:hover:not(:disabled) {
                    background: #b42318;
                }

                @keyframes profileFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes profileSlideUp {
                    from {
                        opacity: 0;
                        transform: translateY(10px) scale(0.98);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                @media (max-width: 480px) {
                    .profile-modal-card {
                        padding: 20px 18px;
                        border-radius: 20px;
                    }

                    .profile-form-actions,
                    .danger-actions {
                        flex-direction: column-reverse;
                    }

                    .profile-form-actions .profile-btn,
                    .danger-actions .profile-btn,
                    .profile-btn.danger-outline {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    );
}

export default function MyProfile({ isOpen, onClose }) {
    const user = getCurrentUser();

    if (!isOpen || !user) return null;

    return <ProfileModalContent user={user} onClose={onClose} />;
}