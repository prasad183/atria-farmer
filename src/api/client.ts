import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

apiClient.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  } else if (config.headers.Authorization) {
    delete config.headers.Authorization;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors (no response from server)
    if (!error.response) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
        return Promise.reject(new Error('Cannot connect to server. Please check if the backend is running and your network connection.'));
      }
      if (error.message.includes('Network Error') || error.message.includes('timeout')) {
        return Promise.reject(new Error('Network request failed. Please check your connection and ensure the server is accessible.'));
      }
      return Promise.reject(new Error('Network request failed. Please check your connection.'));
    }
    
    // Handle HTTP errors with response
    if (error.response?.data?.error) {
      return Promise.reject(new Error(error.response.data.error));
    }
    if (error.response?.data?.message) {
      return Promise.reject(new Error(error.response.data.message));
    }
    if (error.response?.status === 401) {
      return Promise.reject(new Error('Unauthorized. Please login again.'));
    }
    if (error.response?.status === 404) {
      return Promise.reject(new Error('Endpoint not found.'));
    }
    if (error.message) {
      return Promise.reject(new Error(error.message));
    }
    return Promise.reject(new Error(`Request failed with status ${error.response?.status || 'unknown'}`));
  }
);

export { apiClient };

