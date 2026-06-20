import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Replace with your real backend IP if testing on physical device
// For iOS Simulator: http://localhost:3000/api
// For Android Emulator: http://10.0.2.2:3000/api
const BASE_URL = 'https://news-api-09e3.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    const siteId = await SecureStore.getItemAsync('active_site_id');
    if (siteId) {
      config.headers['x-site-id'] = siteId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for unified errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('token');
    }

    const apiError = error.response?.data;
    if (apiError && apiError.success === false) {
      console.warn(`[API Error] ${apiError.code}: ${apiError.message}`);
    }

    return Promise.reject(error);
  }
);

export const setAuthToken = async (token: string | null) => {
  if (token) {
    await SecureStore.setItemAsync('token', token);
  } else {
    await SecureStore.deleteItemAsync('token');
  }
};

export default api;
