import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5001/api', // Your Backend URL
});

// Automatically add the Token to every request if it exists
api.interceptors.request.use((config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
});

export default api;