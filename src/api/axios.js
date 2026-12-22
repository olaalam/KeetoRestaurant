import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
});

const refreshApi = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
});

const refreshUrl = import.meta.env.VITE_REFRESH_TOKEN_URL || '/api/restaurant/auth/refresh';
let isRefreshing = false;
let failedRequests = [];

const getErrorCode = (error) =>
    error?.response?.data?.error?.details?.code ||
    error?.response?.data?.details?.code ||
    error?.response?.data?.error?.code ||
    error?.response?.data?.code;

const clearAuthAndRedirect = () => {
    useAuthStore.getState().setLogout();
    window.location.replace('/login');
};

const processFailedRequests = (error, token = null) => {
    failedRequests.forEach(({ resolve, reject, config }) => {
        if (error) {
            reject(error);
            return;
        }

        config.headers.Authorization = `Bearer ${token}`;
        resolve(api(config));
    });
    failedRequests = [];
};

api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isRefreshRequest = originalRequest?.url?.includes(refreshUrl);
        if (
            error.response?.status !== 401 ||
            originalRequest?._retry ||
            isRefreshRequest
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;
        const authState = useAuthStore.getState();

        if (!authState.refreshToken) {
            clearAuthAndRedirect();
            return Promise.reject(error);
        }

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedRequests.push({ resolve, reject, config: originalRequest });
            });
        }

        isRefreshing = true;

        try {
            const { data } = await refreshApi.post(refreshUrl, {
                refreshToken: authState.refreshToken,
            });
            const refreshData = data?.data || data;
            const newToken = refreshData?.token;
            const newRefreshToken = refreshData?.refreshToken;

            if (!newToken || !newRefreshToken) {
                throw new Error('Refresh response did not include a new token pair');
            }

            authState.setRefreshTokens(newToken, newRefreshToken);
            processFailedRequests(null, newToken);

            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
        } catch (refreshError) {
            processFailedRequests(refreshError);

            const refreshErrorCode = getErrorCode(refreshError);
            const invalidRefreshCodes = [
                'REFRESH_TOKEN_INVALID',
                'ACCOUNT_INACTIVE',
                'RESTAURANT_INACTIVE',
            ];

            if (
                refreshError?.response?.status === 401 &&
                invalidRefreshCodes.includes(refreshErrorCode)
            ) {
                clearAuthAndRedirect();
            }

            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);

export default api;