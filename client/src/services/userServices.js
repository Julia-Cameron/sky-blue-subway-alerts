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

async function throwUserServiceError(defaultLabel, response, data) {
    const detail = data?.error || data?.message || defaultLabel;
    console.error(`[userService] ${defaultLabel} (${response.status} ${response.url}):`, {
        status: response.status,
        message: data?.message,
        error: data?.error,
        body: data,
    });
    throw new Error(data?.error ? `${data.message || defaultLabel}: ${data.error}` : detail);
}

export const updateProfile = async (profileData) => {
    const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT', // or 'PATCH' depending on your backend route
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData),
    });

    const data = await parseResponse(response);
    if (!response.ok) {
        await throwUserServiceError(`Failed to update profile (${response.status})`, response, data);
    }

    return data;
};

export const deleteAccount = async (password) => {
    const response = await fetch(`${API_URL}/users/account`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify(password ? { password } : {}),
    });

    const data = await parseResponse(response);
    if (!response.ok) {
        await throwUserServiceError(`Failed to delete account (${response.status})`, response, data);
    }

    return data;
};

export const deleteUserAccount = deleteAccount;