//SET THE API_URL
const API_URL = '/api/auth';

//REGISTER USER
export const registerUser = async (userData) => {
    //FETCH FROM THE API
    const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });

    //TRANSLATE 
    const data = await response.json();
    //CHECK RESPONSE
    if (!response.ok) throw new Error(data.message || 'Registration Failed');

    //RETURN DATA
    return data;
};

//LOG USER IN
//LOG USER IN
export const logingUser = async (credentials) => {
    //FETCH
    const response = await fetch(`${API_URL}/signin`, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
    });

    //TRANSLATE
    const data = await response.json();
    console.log("Full backend response on login:", data);
    
    //CHECK RESPONSE
    if (!response.ok) throw new Error(data.message || 'Login Failed');
   
    //STORE TOKEN
    if (data.token) {
        localStorage.setItem('token', data.token);
    }
    
    // STORE USER ID (Handles top-level or nested user object formats)
    const userId = data.userId || data._id || (data.user && (data.user._id || data.user.id));
    if (userId) {
        localStorage.setItem('userId', userId);
    }

    // Store user role
    if (data.role) {
        localStorage.setItem('role', data.role);
    } else if (data.user && data.user.role) {
        localStorage.setItem('role', data.user.role);
    }

    //RETURN DATA
    return data;
};