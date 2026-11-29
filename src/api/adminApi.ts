import axios from 'axios';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const STORAGE_KEY = "usanex.admin.auth";

const apiClient = axios.create({
    baseURL: `${baseUrl}/api/admin/dashboard`, 
});

apiClient.interceptors.request.use(
    (config) => {
        const rawAuth = localStorage.getItem(STORAGE_KEY);
        if (rawAuth) {
            try {
                const parsedAuth = JSON.parse(rawAuth);
                if (parsedAuth && parsedAuth.token) {
                    config.headers.Authorization = `Bearer ${parsedAuth.token}`;
                }
            } catch (e) { console.error(e); }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const fetchContentStats = async () => {
    const response = await apiClient.get('/content');
    return response.data;
};

export const fetchPostsDetails = async () => {
    const response = await apiClient.get('/content/posts');
    return response.data;
};

export const fetchReelsDetails = async () => {
    const response = await apiClient.get('/content/reels');
    return response.data;
};

export const fetchMomentsDetails = async () => {
    const response = await apiClient.get('/content/moments');
    return response.data;
};

// NEW: Reports Fetching
export const fetchReportsDetails = async () => {
    const response = await apiClient.get('/reports/list');
    return response.data;
};