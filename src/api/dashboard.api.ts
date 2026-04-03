// src/services/api.ts
import axios from 'axios';

const dashboardAPI = axios.create({
  baseURL: 'http://localhost:5000',     // ← Point to BFF (Important!)
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('API Base URL:', dashboardAPI.defaults.baseURL);

export default dashboardAPI;