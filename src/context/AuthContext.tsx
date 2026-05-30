import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  login: (membershipId: string, username: string, password: string) => Promise<boolean>;
  logout: () => void;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check local storage for token on mount
    const verifyToken = async () => {
      const savedToken = localStorage.getItem('teens_church_token');
      const savedUser = localStorage.getItem('teens_church_user');
      
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        
        try {
          // Double check token is active
          const response = await api.get('/auth/me');
          if (response.data.user) {
            setUser(response.data.user);
            localStorage.setItem('teens_church_user', JSON.stringify(response.data.user));
          } else {
            // Token rejected
            logout();
          }
        } catch (err) {
          console.warn('Silent auth check failed. Sticking locally.', err);
          // Don't log out immediately if offline, but if 401/403:
          if (axiosIsAuthError(err)) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    verifyToken();
  }, []);

  const axiosIsAuthError = (err: any): boolean => {
    return err?.response?.status === 401 || err?.response?.status === 403;
  };

  const login = async (membershipId: string, username: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { membershipId, username, password });
      const { token: receivedToken, user: receivedUser } = response.data;
      
      localStorage.setItem('teens_church_token', receivedToken);
      localStorage.setItem('teens_church_user', JSON.stringify(receivedUser));
      
      setToken(receivedToken);
      setUser(receivedUser);
      setLoading(false);
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err?.response?.data?.error || 'Invalid username or password');
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('teens_church_token');
    localStorage.removeItem('teens_church_user');
    setToken(null);
    setUser(null);
    setError(null);
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated,
      isAdmin,
      loading,
      error,
      login,
      logout,
      setError
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
