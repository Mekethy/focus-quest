import axios from 'axios';


// Create an axios instance that points to our backend API
const API = axios.create({
  baseURL: 'http://localhost:5001/api',
});

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('focusquest_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/auth/profile');

// Quests
export const createQuest = (data) => API.post('/quests', data);
export const getQuests = (params) => API.get('/quests', { params });
export const getQuestById = (id) => API.get(`/quests/${id}`);
export const updateQuestStatus = (id, data) => API.patch(`/quests/${id}/status`, data);
export const deleteQuest = (id) => API.delete(`/quests/${id}`);

// Reflections
export const createReflection = (data) => API.post('/reflections', data);
export const getReflections = () => API.get('/reflections');
export const getReflectionsByQuest = (questId) => API.get(`/reflections/quest/${questId}`);

// Streaks
export const getStreak = () => API.get('/streaks');

// Task History
export const getTaskHistory = () => API.get('/task-history');

export default API;

// Adaptive Difficulty
export const getRecommendedDifficulty = () => API.get('/adaptive/recommend');
export const getCategoryPerformance = (category) => API.get(`/adaptive/category/${category}`);