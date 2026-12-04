const API_URL = '/api/auth';
const AUTH_EVENT = 'auth-change';

function emitAuthChange() {
    window.dispatchEvent(new Event(AUTH_EVENT));
}

export function onAuthChange(callback) {
    window.addEventListener(AUTH_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
        window.removeEventListener(AUTH_EVENT, callback);
        window.removeEventListener('storage', callback);
    };
}

export function getCurrentUser() {
    const token = localStorage.getItem('token');
    if (!token) return null;

    const rawUser = localStorage.getItem('user');
    if (rawUser) {
        try {
            return JSON.parse(rawUser);
        } catch {
            // fall through to stored fields
        }
    }

    const name = localStorage.getItem('userName');
    const email = localStorage.getItem('userEmail');
    const userId = localStorage.getItem('userId');
    const role = localStorage.getItem('role');

    if (name || email || userId) {
        return { _id: userId, name, email, role };
    }

    return null;
}

export function isAuthenticated() {
    return Boolean(localStorage.getItem('token'));
}

export function updateStoredUser(updatedFields) {
    const current = getCurrentUser() || {};
    const merged = { ...current, ...updatedFields };
    localStorage.setItem('user', JSON.stringify(merged));
    if (merged.name) localStorage.setItem('userName', merged.name);
    if (merged.email) localStorage.setItem('userEmail', merged.email);
    emitAuthChange();
    return merged;
}

async function parseResponseBody(response) {
    const text = await response.text();
    if (!text.trim()) return null;
    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

export const registerUser = async (userData) => {
    const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
    });

    const data = await parseResponseBody(response);
    if (!response.ok) {
        throw new Error((data && data.message) || `Registration Failed (${response.status})`);
    }

    return data;
};

export const logingUser = async (credentials) => {
    const response = await fetch(`${API_URL}/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });

    const data = await parseResponseBody(response);
    console.log('Full backend response on login:', data);

    if (!response.ok) {
        throw new Error((data && data.message) || `Login Failed (${response.status})`);
    }

    if (data?.token) {
        localStorage.setItem('token', data.token);
    }

    const userObj = data?.user || {
        _id: data?.userId || data?._id,
        name: data?.name || data?.username || '',
        email: data?.email || credentials.email || '',
        role: data?.role || 'user',
    };

    if (userObj._id) localStorage.setItem('userId', userObj._id);
    if (userObj.role) localStorage.setItem('role', userObj.role);
    if (userObj.name) localStorage.setItem('userName', userObj.name);
    if (userObj.email) localStorage.setItem('userEmail', userObj.email);
    localStorage.setItem('user', JSON.stringify(userObj));

    emitAuthChange();
    return data;
};

export const logoutUser = async () => {
    const token = localStorage.getItem('token');

    try {
        if (token) {
            await fetch(`${API_URL}/signout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
        }
    } catch (error) {
        console.warn('Backend signout request failed, clearing local session:', error);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('role');
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('user');
        emitAuthChange();
    }
};