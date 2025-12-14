/**
 * Auth Context for ClipTagAI
 * Manages authentication state across the app
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, getUser, getToken, isAuthenticated } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getUser());
  const [loading, setLoading] = useState(true);
  const [credits, setCredits] = useState(null);

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (isAuthenticated()) {
        try {
          const userData = await authAPI.getMe();
          setUser(userData);
          const creditsData = await authAPI.getCredits();
          setCredits(creditsData);
        } catch (error) {
          console.error('Auth check failed:', error);
          // Token might be invalid
          authAPI.logout();
          setUser(null);
        }
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const data = await authAPI.login(email, password);
    setUser(data.user);
    const creditsData = await authAPI.getCredits();
    setCredits(creditsData);
    return data;
  };

  const register = async (email, password, name) => {
    const data = await authAPI.register(email, password, name);
    setUser(data.user);
    const creditsData = await authAPI.getCredits();
    setCredits(creditsData);
    return data;
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setCredits(null);
  };

  const refreshCredits = async () => {
    if (isAuthenticated()) {
      const creditsData = await authAPI.getCredits();
      setCredits(creditsData);
      return creditsData;
    }
    return null;
  };

  return (
    <AuthContext.Provider value={{
      user,
      credits,
      loading,
      login,
      register,
      logout,
      refreshCredits,
      isAuthenticated: !!user,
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

export default AuthContext;
