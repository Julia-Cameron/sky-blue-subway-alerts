const API_URL = '/api';

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
}

async function parseResponse(response) {
    const text = await response.text();
    if (!text.trim()) return null;
    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

export const updateProfile = async (profileData) => {
    const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT', // or 'PATCH' depending on your backend route
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData),
    });

    const data = await parseResponse(response);
    if (!response.ok) {
        throw new Error((data && data.message) || `Failed to update profile (${response.status})`);
    }

    return data;
};

export const deleteUserAccount = async (password) => {
    const response = await fetch(`${API_URL}/users/account`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ password }),
    });

    const data = await parseResponse(response);
    if (!response.ok) {
        throw new Error((data && data.message) || `Failed to delete account (${response.status})`);
    }

    return data;
};