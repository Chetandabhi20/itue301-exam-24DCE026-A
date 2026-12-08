import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { token, role } = useAuth();
  const location = useLocation();

  // No token - redirect to login
  if (!token) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  // Token exists but role not authorized
  if (roles && !roles.includes(role)) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}