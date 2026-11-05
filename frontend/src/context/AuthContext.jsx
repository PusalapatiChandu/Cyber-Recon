import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cyber_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('cyber_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const res = await api.getMe();
          setUser(res.user);
          localStorage.setItem('cyber_user', JSON.stringify(res.user));
        } catch (err) {
          console.warn("Could not verify session token:", err.message);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login = async (username, password) => {
    const res = await api.login({ username, password });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('cyber_token', res.token);
    localStorage.setItem('cyber_user', JSON.stringify(res.user));
    return res;
  };

  const register = async (username, email, password, organization, role) => {
    const res = await api.register({ username, email, password, organization, role });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('cyber_token', res.token);
    localStorage.setItem('cyber_user', JSON.stringify(res.user));
    return res;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('cyber_token');
    localStorage.removeItem('cyber_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

