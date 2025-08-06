import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Booking from "./pages/Booking";
import Admin from "./pages/Admin";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Test from "./pages/Test";
import TestImages from "./pages/TestImages";
import TestBookingFlow from "./pages/TestBookingFlow";
import Login from "./pages/Login";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancelled from "./pages/PaymentCancelled";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { AdminLayout } from "./components/admin/AdminLayout";
import { Dashboard } from "./components/admin/Dashboard";
import { SuiteManagement } from "./components/admin/SuiteManagement";
import { RoleManagement } from "./components/admin/RoleManagement";
import { AvailabilityManagement } from "./components/admin/AvailabilityManagement";
import { AmenitiesManagement } from "./components/admin/AmenitiesManagement";
import { OptionalBedsManagement } from "./components/admin/OptionalBedsManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CurrencyProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/test" element={<Test />} />
          <Route path="/test-images" element={<TestImages />} />
          <Route path="/test-booking-flow" element={<TestBookingFlow />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/bookings" element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="suites" element={<SuiteManagement />} />
            <Route path="amenities" element={<AmenitiesManagement />} />
            <Route path="bookings" element={<Admin />} />
            <Route path="availability" element={<AvailabilityManagement />} />
            <Route path="optional-beds" element={<OptionalBedsManagement />} />
            <Route path="pricing" element={<div className="p-8"><h1 className="text-3xl font-bold">Pricing Rules</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
            <Route path="roles" element={<RoleManagement />} />
            <Route path="settings" element={<div className="p-8"><h1 className="text-3xl font-bold">Settings</h1><p className="text-muted-foreground mt-2">Coming soon...</p></div>} />
          </Route>
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/booking/payment-success" element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          } />
          <Route path="/booking/payment-cancelled" element={
            <ProtectedRoute>
              <PaymentCancelled />
            </ProtectedRoute>
          } />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
      </CurrencyProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
