import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

// Configure Axios interceptor from React component
export const setupAxiosInterceptors = (getToken: () => Promise<string>) => {
    api.interceptors.request.use(async (config) => {
        try {
            const token = await getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (e) {
            // Token fetch failed usually means we need to re-login, but we can pass through
        }
        return config;
    });
};

export default api;
