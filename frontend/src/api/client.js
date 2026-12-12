import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(err) {
  const data = err?.response?.data;
  if (data?.details?.length) {
    return data.details.map((d) => `${d.field}: ${d.message}`).join(' | ');
  }
  return data?.message || 'Something went wrong . Please try again.';
}