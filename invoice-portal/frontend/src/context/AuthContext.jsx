import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginAPI, logout as logoutAPI } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    // FIX: Wrap in try/catch — if localStorage contains corrupt JSON this
    // would crash the entire app. Gracefully fall back to null instead.
    () => {
      try {
        return JSON.parse(localStorage.getItem('user')) || null;
      } catch {
        return null;
      }
    }
  );

  const login = async (credentials) => {
    const res = await loginAPI(credentials);
    setUser(res.data.user);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res;
  };

  const logout = async () => {
    try {
      await logoutAPI();
    } catch {
      // Even if the API call fails, clear local state
    }
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
