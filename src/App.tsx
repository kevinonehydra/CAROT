import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth-context";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuditorRoute } from "@/components/AuditorRoute";
import Index from "./pages/Index";
import NewAudit from "./pages/NewAudit";
import AuditDetail from "./pages/AuditDetail";
import Settings from "./pages/Settings";
import AuditReport from "./pages/AuditReport";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import PortalSelect from "./pages/PortalSelect";
import AuditorGate from "./pages/AuditorGate";
import AuditeeDashboard from "./pages/AuditeeDashboard";
import NotFound from "./pages/NotFound";
import About from "./pages/About";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/about" element={<About />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/onboarding" element={<ProtectedRoute allowNoOrganization><Onboarding /></ProtectedRoute>} />
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
            <Route path="/audit/new" element={<ProtectedRoute><NewAudit /></ProtectedRoute>} />
            <Route path="/audit/:id" element={<ProtectedRoute><AuditDetail /></ProtectedRoute>} />
            <Route path="/audit/:id/report" element={<ProtectedRoute><AuditReport /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
