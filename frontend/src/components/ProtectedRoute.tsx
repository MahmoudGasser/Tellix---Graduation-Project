import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const authToken = localStorage.getItem("authToken");
  
  // If no token found, redirect to landing page
  if (!authToken) {
    return <Navigate to="/" replace />;
  }
  
  // If authenticated, render the protected content
  return <>{children}</>;
}
