import React from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';
import { getDefaultRouteForRole } from '../utils/navigation';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('user' | 'clubAdmin' | 'staff')[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  console.log("[ProtectedRoute] loading:", loading, "isAuthenticated:", isAuthenticated, "user:", user?.role ?? null, "allowedRoles:", allowedRoles ?? null);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <>{children}</>;
};
