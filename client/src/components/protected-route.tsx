import { useAuth } from "@/hooks/use-auth";
import { hasRole } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        setLocation("/login");
        return;
      }
      
      if (requiredRoles && !hasRole(requiredRoles)) {
        setLocation("/dashboard");
        return;
      }
    }
  }, [user, isLoading, requiredRoles, setLocation]);

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user || (requiredRoles && !hasRole(requiredRoles))) {
    return null;
  }

  return <>{children}</>;
}
