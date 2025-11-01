import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  Home,
  User,
  Gift,
  Zap,
  Ticket,
  BarChart3,
  CreditCard,
  Users,
  Database,
  Settings,
  Crown,
  LogOut,
  UserPlus,
  ShoppingCart,
  Mail,
  QrCode,
  LucideIcon
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const menuItems = [
  { titleKey: 'dashboardMenu', url: '/dashboard', icon: Home, roles: ['admin', 'business_owner', 'staff', 'user'] },
  { titleKey: 'profile', url: '/dashboard/profile', icon: User, roles: ['admin', 'business_owner', 'staff'] }, // Hidden for 'user' role
  { titleKey: 'rewards', url: '/dashboard/rewards', icon: Gift, roles: ['admin', 'business_owner'] },
  { titleKey: 'wheelSettings', url: '/dashboard/wheel', icon: Zap, roles: ['admin', 'business_owner'] },
  { titleKey: 'coupons', url: '/dashboard/coupons', icon: Ticket, roles: ['admin', 'business_owner', 'staff'] },
  { titleKey: 'analytics', url: '/dashboard/analytics', icon: BarChart3, roles: ['admin', 'business_owner'] },
  { titleKey: 'billing', url: '/dashboard/billing', icon: CreditCard, roles: ['admin', 'business_owner', 'user'] },
  { titleKey: 'teamMembers', url: '/dashboard/team', icon: Users, roles: ['admin', 'business_owner'] },
  { titleKey: 'leads', url: '/dashboard/leads', icon: Database, roles: ['admin', 'business_owner'] },
  { titleKey: 'orderHistory', url: '/dashboard/order-history', icon: Database, roles: ['admin', 'business_owner', 'user'] },
  { titleKey: 'emailMonitoring', url: '/dashboard/email-monitoring', icon: Mail, roles: ['admin', 'business_owner'] },
  { titleKey: 'qrRewards', url: '/dashboard/qr-rewards', icon: QrCode, roles: ['admin', 'business_owner'] },
  { titleKey: 'settings', url: '/dashboard/settings', icon: Settings, roles: ['admin', 'business_owner', 'staff', 'user'] },
];

const adminItems = [
  { titleKey: 'adminPanel', url: '/dashboard/admin', icon: Crown, roles: ['admin'] },
  { titleKey: 'users', url: '/dashboard/admin/users', icon: Users, roles: ['admin'] },
  { titleKey: 'orders', url: '/dashboard/admin/orders', icon: ShoppingCart, roles: ['admin'] },
  { titleKey: 'addUser', url: '/dashboard/admin/add-user', icon: UserPlus, roles: ['admin'] },
  { titleKey: 'planManagement', url: '/dashboard/admin/plans', icon: CreditCard, roles: ['admin'] },
  { titleKey: 'systemAnalytics', url: '/dashboard/admin/analytics', icon: BarChart3, roles: ['admin'] },
  { titleKey: 'paymentConfig', url: '/dashboard/admin/payment-config', icon: CreditCard, roles: ['admin'] },
  { titleKey: 'emailMonitoring', url: '/dashboard/email-monitoring', icon: Mail, roles: ['admin'] },
  { titleKey: 'qrRewards', url: '/dashboard/qr-rewards', icon: QrCode, roles: ['admin'] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { user, userRole, signOut } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === 'collapsed';

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return currentPath === '/dashboard';
    }
    return currentPath.startsWith(path);
  };

  const canAccessItem = (item: { titleKey: string; url: string; icon: LucideIcon; roles: string[] }) => {
    // If no user role, deny access
    if (!userRole) return false;
    
    // Check if user role is in the allowed roles for this item
    return item.roles.includes(userRole);
  };

  const getNavCls = (active: boolean) =>
    active ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'hover:bg-sidebar-accent/50';

  return (
    <Sidebar className={collapsed ? 'w-14' : 'w-64'} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg gradient-bg flex items-center justify-center">
            <span className="text-sm font-bold text-primary-foreground">RR</span>
          </div>
          {!collapsed && (
            <div>
              <div className="font-semibold gradient-text">ReviewRiches</div>
              <div className="text-xs text-sidebar-foreground/60">
                {user?.user_metadata?.full_name || user?.email}
              </div>
            </div>
          )}
        </div>
        {!collapsed && userRole && (
          <Badge variant="secondary" className="capitalize mt-2">
            {userRole.replace('_', ' ')}
          </Badge>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.filter(canAccessItem).map((item) => (
                <SidebarMenuItem key={item.titleKey}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className={getNavCls(isActive(item.url))}
                      end={item.url === '/dashboard'}
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && (
                        <span className="flex items-center gap-2">
                          {t(item.titleKey)}
                          {userRole === 'user' && (item.titleKey === 'analytics' || item.titleKey === 'teamMembers') && (
                            <Badge variant="secondary" className="text-xs">Pro</Badge>
                          )}
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {userRole === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.filter(canAccessItem).map((item) => (
                  <SidebarMenuItem key={item.titleKey}>
                    <SidebarMenuButton asChild>
                      <NavLink 
                        to={item.url} 
                        className={getNavCls(isActive(item.url))}
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{t(item.titleKey)}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
