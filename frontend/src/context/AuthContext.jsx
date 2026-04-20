import { createContext, useContext, useState, useEffect } from 'react';
import { authEvents, authService, persistAuthSession } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncFromStorage = () => {
    const currentToken = localStorage.getItem('token');

    if (!currentToken) {
      setToken(null);
      setUser(null);
      return;
    }

    const storedUserId = localStorage.getItem('userId');
    setToken(currentToken);
    setUser({
      id: storedUserId,
      _id: storedUserId,
      name: localStorage.getItem('userName'),
      role: localStorage.getItem('userRole'),
      email: localStorage.getItem('userEmail'),
      phone: localStorage.getItem('userPhone')
    });
  };

  // Initialize from localStorage
  useEffect(() => {
    syncFromStorage();
    setLoading(false);
    
    // Listen for custom auth events from axios interceptors or other tabs
    const handleAuthStateChange = () => {
      syncFromStorage();
    };
    window.addEventListener(authEvents.AUTH_STATE_EVENT, handleAuthStateChange);
    return () => window.removeEventListener(authEvents.AUTH_STATE_EVENT, handleAuthStateChange);
  }, []);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    persistAuthSession(response.data);
    syncFromStorage();
    return response;
  };

  const register = async (userDataPayload) => {
    const response = await authService.register(userDataPayload);
    persistAuthSession(response.data);
    syncFromStorage();
    return response;
  };

  const updateUser = (userData) => {
    persistAuthSession({ token: localStorage.getItem('token'), user: userData });
    syncFromStorage();
  };

  const logout = () => {
    authService.logout();
    syncFromStorage();
  };

  const isAuth = !!token;

  return (
    <AuthContext.Provider value={{ user, token, isAuth, login, register, logout, loading, updateUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
