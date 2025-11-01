import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  userRole: string | null;
  signInWithEmail: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUpWithEmail: (email: string, password: string, businessName?: string) => Promise<{ error: AuthError | null }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Fetch user role
          setTimeout(async () => {
            try {
              const { data: roleData } = await supabase
                .from('user_roles')
                .select('role')
                .eq('user_id', session.user.id)
                .single();
                
              setUserRole(roleData?.role || null);
            } catch (error) {
              console.error('Error fetching user role:', error);
            }
          }, 0);
        } else {
          setUserRole(null);
        }
        
        setLoading(false);

        if (event === 'SIGNED_IN') {
          toast({
            title: "Welcome!",
            description: "You have successfully signed in.",
          });
          
          // Redirect to appropriate dashboard after successful login
          setTimeout(() => {
            const currentPath = window.location.pathname;
            if (currentPath !== '/dashboard' && currentPath !== '/dashboard/admin') {
              // Check user role and redirect appropriately
              setTimeout(async () => {
                try {
                  const { data: roleData } = await supabase
                    .from('user_roles')
                    .select('role')
                    .eq('user_id', session.user.id)
                    .single();
                  
                  if (roleData?.role === 'admin' && currentPath.includes('admin-login')) {
                    window.location.href = '/dashboard/admin';
                  } else if (roleData?.role !== 'admin') {
                    window.location.href = '/dashboard';
                  }
                } catch (error) {
                  console.error('Error fetching role for redirect:', error);
                  window.location.href = '/dashboard';
                }
              }, 100);
            }
          }, 1000);
        }
      }
    );

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        try {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .single();
            
          setUserRole(roleData?.role || null);
        } catch (error) {
          console.error('Error fetching user role:', error);
        }
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [toast]);

  const signInWithEmail = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUpWithEmail = async (email: string, password: string, businessName?: string) => {
    try {
      // First, sign up the user
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: businessName ? { business_name: businessName } : undefined,
        }
      });

      if (error) {
        return { error };
      }

      // If signup was successful and we have a user ID, assign default role
      if (data.user?.id) {
        try {
          // Assign default 'user' role
          const { error: roleError } = await supabase
            .from('user_roles')
            .insert({
              user_id: data.user.id,
              role: 'user' // Default role for new registrations
            });

          if (roleError) {
            console.error('Error assigning default role:', roleError);
            // Don't throw error here - user is still created successfully
          } else {
            console.log('Default role assigned successfully for user:', data.user.id);
          }

          // Also create a profile record if it doesn't exist
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              user_id: data.user.id,
              display_name: businessName || email.split('@')[0],
              business_name: businessName || '',
              subscription_status: 'trial',
              created_at: new Date().toISOString(),
              business_email: email
            }, {
              onConflict: 'user_id'
            });

          if (profileError) {
            console.error('Error creating profile:', profileError);
            // Don't throw error here - user is still created successfully
          } else {
            console.log('Profile created successfully for user:', data.user.id);
          }
        } catch (roleAssignmentError) {
          console.error('Error in role assignment process:', roleAssignmentError);
          // Continue - user is still created successfully
        }
      }

      return { error: null };
    } catch (signupError) {
      console.error('Error signing up:', signupError);
      return { error: signupError };
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        }
      }
    });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Goodbye!",
        description: "You have been signed out successfully.",
      });
    }
  };

  const value = {
    user,
    session,
    loading,
    userRole,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};