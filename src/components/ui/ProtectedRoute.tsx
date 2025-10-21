import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  allowedRoles: string[];
  children: React.ReactNode;
  redirectPath?: string;
  unauthorizedRedirect?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  allowedRoles, 
  children, 
  redirectPath = "/",
  unauthorizedRedirect = "/"
}) => {
  const location = useLocation();
  const userRole = localStorage.getItem('userRole');
  const isAuthenticated = !!userRole;

  // ✅ Authentication check
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={redirectPath} 
        state={{ from: location, message: 'Please login to access this page' }} 
        replace 
      />
    );
  }

  // ✅ Authorization check
  if (!allowedRoles.includes(userRole)) {
    return (
      <Navigate 
        to={unauthorizedRedirect} 
        state={{ 
          from: location, 
          message: 'You do not have permission to access this page',
          requiredRoles: allowedRoles,
          userRole 
        }} 
        replace 
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
