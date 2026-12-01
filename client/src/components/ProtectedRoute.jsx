import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
    const token = localStorage.getItem('token');

    // Check if token is missing, null, undefined, or empty string
    if (!token || token === "undefined" || token === "null") {
        // Clear out invalid residue and redirect to login
        localStorage.removeItem('token');
        return <Navigate to="/" replace />;
    }

    return children;
}