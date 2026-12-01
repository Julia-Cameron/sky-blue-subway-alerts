//SET THE API URL
const API_URL = '/api/reports';

//FUNCTION TO FETCH FROM THE DATABASE USING USER TOKEN
export const fetchReports = async () => {
    //GET THE TOKEN FROM THE LOCAL STORAGE
    const token = localStorage.getItem('token');

    //FETCH FROM THE API
    const response = await fetch(API_URL, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });

    //Translate the Response to Json
    const data = await response.json();
   

    //CHECK THE RESPONSE
    if (!response.ok) throw new Error(data.message || 'Failed to Fetch');
    return data;
};

//POST A REPORT

export const postReports = async (userData) => {
    //GET THE TOKEN FROM THE LOCAL STORAGE
    const token = localStorage.getItem('token');
    

    //FETCH FROM THE API
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body : JSON.stringify(userData)
    });

    //Translate the Response to Json
    const data = await response.json();

    //CHECK THE RESPONSE
    if (!response.ok) throw new Error(data.message || 'Failed to Save Report');
    return data;
};

// PATCH /api/reports/:id/vote
export const voteOnReport = async (reportId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/${reportId}/vote`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to record vote');
    return data;
};

// Fetch all transit lines
export const fetchLines = async () => {
    const token = localStorage.getItem('token');
    const response = await fetch('/api/transit/lines', {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to fetch lines');
    return data.lines || data;
};

// Fetch stations belonging to a specific line ID
export const fetchStationsByLine = async (lineId) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/transit/lines/${lineId}/stations`, {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Failed to fetch stations');
    return data.stations || data;
};

/**
 * Update an existing transit report by ID.
 */
export const updateReport = async (reportId, updateData) => {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`/api/reports/${reportId}`, {
        method: 'PUT', // or 'PATCH' depending on your backend route definition
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(updateData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to update report');
    }
    
    return data;
};

// PATCH /api/reports/:id/resolve - Mark a report as resolved
export const resolveReport = async (reportId) => {
    const token = localStorage.getItem('token');

    const response = await fetch(`/api/reports/${reportId}/resolve`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to resolve report');
    }

    return data;
};