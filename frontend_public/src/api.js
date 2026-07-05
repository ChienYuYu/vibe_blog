// src/api.js
import axios from 'axios';
const api = axios.create({
  baseURL: 'http://localhost:3000/api', // 對接你的 Node.js 後端
});
export default api;