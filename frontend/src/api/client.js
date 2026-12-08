import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL
});

export const authHeader = (token) => ({
  Authorization: `Bearer ${token}`
});

export default client;