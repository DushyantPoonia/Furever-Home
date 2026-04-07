import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const petService = {
  getPets: () => api.get('/pets'),
  getPetById: (id) => api.get(`/pets/${id}`),
  create: (data) => api.post('/pets', data),
  update: (id, data) => api.put(`/pets/${id}`, data),
  delete: (id) => api.delete(`/pets/${id}`),
}

export const adoptionService = {
  createAdoptionRequest: (data) => api.post('/adoptions', data),
  getUserRequests: () => api.get('/adoptions/user'),
  getShelterRequests: () => api.get('/adoptions/shelter'),
  updateRequestStatus: (id, status) => api.put(`/adoptions/${id}`, { status }),
}

export const userService = {
  addToFavorites: (petId) => api.post('/users/favorites', { petId }),
  removeFromFavorites: (petId) => api.delete(`/users/favorites/${petId}`),
  getFavorites: () => api.get('/users/favorites'),
}

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('token')
  },
}

export default api
