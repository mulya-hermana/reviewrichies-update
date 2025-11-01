import { CreateAdminButton } from '@/components/CreateAdminButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

const CreateAdmin = () => {
  const { userRole } = useAuth();

  if (userRole !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>You need admin privileges to access this page.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Admin User</CardTitle>
          <CardDescription>
            Create the main admin user account for the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              <p><strong>Email:</strong> hermanamulya0@gmail.com</p>
              <p><strong>Password:</strong> Admin123@</p>
              <p><strong>Role:</strong> Admin</p>
            </div>
            <CreateAdminButton />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateAdmin;