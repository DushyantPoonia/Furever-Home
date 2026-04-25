import API from '../api/axios.js';

const AUTH_STATE_EVENT = 'auth-state-changed';
const extractPayload = (response) => response?.data?.data ?? response?.data ?? null;

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (import.meta.env.DEV) {
    const safeData = config.data && typeof config.data === 'object'
      ? {
          ...config.data,
          ...(config.data.password ? { password: '[REDACTED]' } : {}),
          ...(config.data.confirmPassword ? { confirmPassword: '[REDACTED]' } : {}),
        }
      : config.data;

    console.log('[API request]', {
      method: config.method,
      url: `${config.baseURL || ''}${config.url || ''}`,
      data: safeData,
      headers: config.headers,
    });
  }

  return config;
});

API.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      console.log('[API response]', {
        url: `${response.config.baseURL || ''}${response.config.url || ''}`,
        status: response.status,
        data: response.data,
      });
    }

    return response;
  },
  (error) => {
    if (import.meta.env.DEV) {
      console.error('[API error]', {
        url: `${error.config?.baseURL || ''}${error.config?.url || ''}`,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    }

    return Promise.reject(error);
  }
);

export const petService = {
  getPets: (params) => API.get('/pets', { params }),
  getPetById: (id) => API.get(`/pets/${id}`),
  create: (data) => API.post('/pets', data),
  update: (id, data) => API.put(`/pets/${id}`, data),
  delete: (id) => API.delete(`/pets/${id}`),
};

export const matchService = {
  matchPets: (data) => API.post('/match-pets', data),
};

export const adoptionService = {
  createAdoptionRequest: ({ petId, message }) => API.post(`/requests/${petId}`, { message }),
  getUserRequests: () => API.get('/requests/user'),
  getShelterRequests: () => API.get('/requests/shelter'),
  updateRequestStatus: (id, status) => API.put(`/requests/${id}`, { status }),
};

export const messageService = {
  sendMessage: (data) => API.post('/messages', data),
  getMessages: (adoptionRequestId) => API.get(`/messages/${adoptionRequestId}`),
  getUnreadCount: () => API.get('/messages/unread'),
};

export const notificationService = {
  getNotifications: (params) => API.get('/notifications', { params }),
  markAsRead: (id) => API.put(`/notifications/${id}/read`),
  markAllAsRead: () => API.put('/notifications/mark-all-read'),
  getUnreadCount: () => API.get('/notifications/unread'),
};

export const storyService = {
  getStories: () => API.get('/stories'),
  createStory: (data) => API.post('/stories', data),
  addComment: (storyId, data) => API.post(`/stories/${storyId}/comments`, data),
  deleteComment: (storyId, commentId) => API.delete(`/stories/${storyId}/comments/${commentId}`),
  toggleLike: (storyId) => API.post(`/stories/${storyId}/like`),
  deleteStory: (storyId) => API.delete(`/stories/${storyId}`),
};

export const userService = {
  getProfile: () => API.get('/users/me'),
  updateProfile: (data) => API.put('/users/me', data),
  addToFavorites: (petId) => API.post('/users/favorites', { petId }),
  removeFromFavorites: (petId) => API.delete(`/users/favorites/${petId}`),
  getFavorites: () => API.get('/users/favorites'),
};

export const authService = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  register: (userData) => API.post('/auth/register', userData),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  logout: () => {
    sessionStorage.setItem('intentional-logout', 'true');
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userLocation');
    localStorage.removeItem('userAvatar');
    localStorage.removeItem('userCreatedAt');
    window.dispatchEvent(new Event(AUTH_STATE_EVENT));
    window.location.replace('/');
  },
};

export const persistAuthSession = (responseData, fallbackName = '') => {
  const token = responseData?.token || responseData?.data?.token;
  const user = responseData?.user || responseData?.data?.user;
  const userName = user?.name || fallbackName;
  const userRole = user?.role || 'adopter';
  const userEmail = user?.email || '';
  const userPhone = user?.phone || '';
  const userLocation = user?.location || '';
  const userAvatar = user?.avatar || '';
  const userId = user?._id || user?.id || '';
  const userCreatedAt = user?.createdAt || '';

  if (token) {
    localStorage.setItem('token', token);
  }

  if (userId) {
    localStorage.setItem('userId', userId);
  }

  if (userName) {
    localStorage.setItem('userName', userName);
  }

  if (userRole) {
    localStorage.setItem('userRole', userRole);
  }

  if (userEmail) {
    localStorage.setItem('userEmail', userEmail);
  }

  if (userPhone) {
    localStorage.setItem('userPhone', userPhone);
  } else {
    localStorage.removeItem('userPhone');
  }

  if (userLocation) {
    localStorage.setItem('userLocation', userLocation);
  } else {
    localStorage.removeItem('userLocation');
  }

  if (userAvatar) {
    localStorage.setItem('userAvatar', userAvatar);
  } else {
    localStorage.removeItem('userAvatar');
  }

  if (userCreatedAt) {
    localStorage.setItem('userCreatedAt', userCreatedAt);
  } else {
    localStorage.removeItem('userCreatedAt');
  }

  window.dispatchEvent(new Event(AUTH_STATE_EVENT));
};

export const authEvents = {
  AUTH_STATE_EVENT,
};

export {
  extractPayload,
};

export default API;
