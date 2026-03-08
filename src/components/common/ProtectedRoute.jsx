import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loading from './Loading';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, loading, rol } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  console.log('ProtectedRoute - Rol actual:', rol); // 👈 VER LOG
  console.log('Roles permitidos:', allowedRoles);

  if (allowedRoles.length > 0 && !allowedRoles.includes(rol)) {
    // Redirigir según su rol actual
    if (rol === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (rol === 'vendedor') {
      return <Navigate to="/vendedor/dashboard" replace />;
    } else {
      return <Navigate to="/productos" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;