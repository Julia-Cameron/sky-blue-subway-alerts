const API_URL = '/api/auth';
const AUTH_EVENT = 'auth-change';

function emitAuthChange() {
    window.dispatchEvent(new Event(AUTH_EVENT));
}

function persistAuthSession(data, fallbackCredentials = {}) {
    if (!data) return;

    if (data?.token) {
        localStorage.setItem('token', data.token);
    }

    const userObj = data?.user || {
        _id: data?.userId || data?._id,
        name: data?.name || data?.username || fallbackCredentials.name || '',
        email: data?.email || fallbackCredentials.email || '',
        role: data?.role || 'user',
    };

    if (userObj._id) localStorage.setItem('userId', userObj._id);
    if (userObj.role) localStorage.setItem('role', userObj.role);
    if (userObj.name) localStorage.setItem('userName', userObj.name);
    if (userObj.email) localStorage.setItem('userEmail', userObj.email);
    if (userObj._id || userObj.name || userObj.email) {
        localStorage.setItem('user', JSON.stringify(userObj));
    }

    if (data?.token) {
        emitAuthChange();
    }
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

async function throwApiError(defaultLabel, response, data) {
    const detail = data?.error || data?.message || defaultLabel;
    console.error(`[authServices] ${defaultLabel} (${response.status} ${response.url}):`, {
        status: response.status,
        message: data?.message,
        error: data?.error,
        body: data,
    });
    throw new Error(data?.error ? `${data.message || defaultLabel}: ${data.error}` : detail);
}

export const registerUser = async (userData) => {
    const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
    });

    const data = await parseResponseBody(response);
    if (!response.ok) {
        await throwApiError(`Registration Failed (${response.status})`, response, data);
    }

    persistAuthSession(data, { name: userData.name, email: userData.email });

    if (!localStorage.getItem('token') && userData?.email && userData?.password) {
        return logingUser({ email: userData.email, password: userData.password });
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
        await throwApiError(`Login Failed (${response.status})`, response, data);
    }

    if (!data?.token) {
        throw new Error('Signed in, but no authentication token was returned.');
    }

    persistAuthSession(data, { email: credentials.email });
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
