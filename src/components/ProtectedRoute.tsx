import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: string;
  redirectIfAuthenticated?: boolean;
}

const ProtectedRoute = ({ children, requireRole, redirectIfAuthenticated }: ProtectedRouteProps) => {
  const { user, loading, userRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (redirectIfAuthenticated && user) {
        navigate('/dashboard');
        return;
      }
      
      if (!user && !redirectIfAuthenticated) {
        navigate('/login');
      }
    }
  }, [user, loading, navigate, redirectIfAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (redirectIfAuthenticated && user) {
    return null; // Will redirect to dashboard
  }

  if (!user && !redirectIfAuthenticated) {
    return null; // Will redirect to login
  }

  if (requireRole && userRole !== requireRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
          <p className="text-muted-foreground">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;