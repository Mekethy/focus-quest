import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ProtectedRoute to wrap anything that should only be accessible to logged in users
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Show a loading screen while the app checks if the user is authenticated
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading your quest log...</p>
      </div>
    );
  }

  // If no user is logged in then redirect to the login page
  if (!user) {
    return <Navigate to="/login" />;
  }

  // User is authenticated then render the protected page
  return children;
};

export default ProtectedRoute;