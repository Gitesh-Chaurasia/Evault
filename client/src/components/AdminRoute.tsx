import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { isAuthenticated, isAdmin, isVerifier, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  // If not authenticated, redirect to admin login
  if (!isAuthenticated) {
    return <Navigate to="/admin-login" />;
  }

  // If authenticated but not admin/verifier, redirect to user vault
  if (!isAdmin && !isVerifier) {
    return <Navigate to="/vault" />;
  }

  return <>{children}</>;
};

export default AdminRoute;
