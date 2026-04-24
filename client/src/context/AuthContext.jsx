import React, { createContext, useState, useEffect, useContext } from 'react';
import { getProfile } from '../services/api';

// Create a React Context for authentication state to allow components to access user data
const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// AuthProvider wraps the entire app and manages authentication state
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);      // Stores the logged-in user's data
  const [loading, setLoading] = useState(true); // True while checking if user is already logged in

  // Checks if a token exists in localStorage and tries to load the user's profile based on token
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('focusquest_token');
      if (token) {
        try {
          const res = await getProfile();
          setUser(res.data.user);
        } catch (error) {
          // If token is invalid then remove the token and user data
          localStorage.removeItem('focusquest_token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  // Saves the token to localStorage and sets the user state
  const login = (token, userData) => {
    localStorage.setItem('focusquest_token', token);
    setUser(userData);
  };

  // Clears the token and user state to log the user out
  const logout = () => {
    localStorage.removeItem('focusquest_token');
    setUser(null);
  };

  // Provide auth state and functions to all child components
  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};