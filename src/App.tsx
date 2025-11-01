import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Landing from "./pages/Landing";
import PlayWheel from "./pages/PlayWheel";
import ScanQR from "./pages/ScanQR";
import Demo from "./pages/Demo";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import CheckoutCancel from "./pages/CheckoutCancel";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderConfirmationErrorBoundary from "@/components/OrderConfirmationErrorBoundary";
import DashboardLayout from "./pages/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/dashboard/Profile";
import Rewards from "./pages/dashboard/Rewards";
import Wheel from "./pages/dashboard/Wheel";
import Coupons from "./pages/dashboard/Coupons";
import Analytics from "./pages/dashboard/Analytics";
import Billing from "./pages/dashboard/Billing";
import Team from "./pages/dashboard/Team";
import Leads from "./pages/dashboard/Leads";
import Settings from "./pages/dashboard/Settings";
import Admin from "./pages/dashboard/Admin";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import AdminAnalytics from "./pages/dashboard/AdminAnalytics";
import Orders from "./pages/dashboard/Orders";
import PaymentConfiguration from "./pages/dashboard/PaymentConfiguration";
import AddUser from "./pages/dashboard/AddUser";
import PlanCustomization from "./pages/dashboard/PlanCustomization";
import NotFound from "./pages/NotFound";
import PublicProfile from "./pages/PublicProfile";
import VoucherScan from "./pages/VoucherScan";
import ReviewToRevenue from "./pages/ReviewToRevenue";
import AdminLogin from "./pages/AdminLogin";
import CreateAdmin from "./pages/CreateAdmin";
import UserManagement from "./pages/dashboard/admin/UserManagement";
// import AdminPlanManagement from "./pages/dashboard/AdminPlanManagement";
import OrderHistory from "./pages/dashboard/OrderHistory";
import ScanWheel from "./pages/ScanWheel";
import EmailMonitoring from "./pages/dashboard/EmailMonitoring";
import QRRewards from "./pages/dashboard/QRRewards";
import RewardClaim from "./pages/RewardClaim";
import ProtectedRoute from "@/components/ProtectedRoute";
import Help from "./pages/Help";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import ResetPassword from "./pages/ResetPassword";
import Pricing from "./pages/Pricing";
import OurStory from "./pages/OurStory";
import Features from "./pages/Features";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ThemeProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
              <Routes>
              {/* Public routes - no authentication required */}
              <Route path="/" element={<Landing />} />
              <Route path="/play/:slug" element={<PlayWheel />} />
              <Route path="/scan-qr/:slug" element={<ScanQR />} />
              <Route path="/scan/:slug" element={<ScanWheel />} />
              <Route path="/spin/:slug" element={<ReviewToRevenue />} />
              <Route path="/demo" element={<Demo />} />
              <Route path="/login" element={
                <ProtectedRoute redirectIfAuthenticated>
                  <Login />
                </ProtectedRoute>
              } />
              <Route path="/register" element={
                <ProtectedRoute redirectIfAuthenticated>
                  <Register />
                </ProtectedRoute>
              } />
              <Route path="/admin-login" element={
                <ProtectedRoute redirectIfAuthenticated>
                  <AdminLogin />
                </ProtectedRoute>
              } />
              <Route path="/create-admin" element={<CreateAdmin />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/checkout/success" element={<CheckoutSuccess />} />
              <Route path="/checkout/cancel" element={<CheckoutCancel />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/review/:username" element={<PublicProfile />} />
              <Route path="/profile/:username" element={<PublicProfile />} />
              <Route path="/voucher/:code" element={<VoucherScan />} />
              <Route path="/reward-claim/:token" element={<RewardClaim />} />
              <Route path="/help" element={<Help />} />
              <Route path="/legal/privacy" element={<Privacy />} />
              <Route path="/legal/terms" element={<Terms />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/our-story" element={<OurStory />} />
              <Route path="/features" element={<Features />} />
              
              {/* Protected dashboard routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="rewards" element={<Rewards />} />
                <Route path="wheel" element={<Wheel />} />
                <Route path="coupons" element={<Coupons />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="billing" element={<Billing />} />
                <Route path="team" element={<Team />} />
                <Route path="leads" element={<Leads />} />
                <Route path="order-history" element={<OrderHistory />} />
                <Route path="email-monitoring" element={<EmailMonitoring />} />
                <Route path="qr-rewards" element={<QRRewards />} />
                <Route path="settings" element={<Settings />} />
                <Route 
                  path="admin/*" 
                  element={
                    <ProtectedRoute requireRole="admin">
                      <Admin />
                    </ProtectedRoute>
                  } 
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="payment-config" element={<PaymentConfiguration />} />
                  <Route path="analytics" element={<AdminAnalytics />} />
                  <Route path="plans" element={<PlanCustomization />} />
                  <Route path="add-user" element={<AddUser />} />
                  <Route path="users" element={<UserManagement />} />
                </Route>
              </Route>
              
              <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
    </QueryClientProvider>
  );
};

export default App;
