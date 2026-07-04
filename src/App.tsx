import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth-context";
import { ThemeProvider } from "@/lib/theme";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuditorRoute } from "@/components/AuditorRoute";
import Index from "./pages/Index";
import NewAudit from "./pages/NewAudit";
import AuditDetail from "./pages/AuditDetail";
import Settings from "./pages/Settings";
import AuditReport from "./pages/AuditReport";
import AuditAnalysis from "./pages/AuditAnalysis";
import Remediation from "./pages/Remediation";
import SiteAdvisor from "./pages/SiteAdvisor";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import PortalSelect from "./pages/PortalSelect";
import AuditorGate from "./pages/AuditorGate";
import AuditeeDashboard from "./pages/AuditeeDashboard";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Investors from "./pages/Investors";
import RiskChecklist from "./pages/RiskChecklist";
import Marketplace from "./pages/Marketplace";
import ProviderPassport from "./pages/ProviderPassport";
import QAPreview from "./pages/QAPreview";
import QAAppMap from "./pages/QAAppMap";
import { QA_PREVIEW_ENABLED } from "@/lib/qa-mode";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/about" element={<About />} />
            <Route path="/investors" element={<Investors />} />
            <Route path="/blog/data-center-risk-management-checklist" element={<RiskChecklist />} />
            {QA_PREVIEW_ENABLED && <Route path="/qa-preview" element={<QAPreview />} />}
            {QA_PREVIEW_ENABLED && <Route path="/qa-preview/app-map" element={<QAAppMap />} />}
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/site-advisor" element={<SiteAdvisor />} />
            <Route path="/provider/:id" element={<ProviderPassport />} />
            <Route path="/onboarding" element={<ProtectedRoute allowNoOrganization><Onboarding /></ProtectedRoute>} />
            <Route path="/portal" element={<ProtectedRoute><PortalSelect /></ProtectedRoute>} />
            <Route path="/auditor/gate" element={<ProtectedRoute><AuditorGate /></ProtectedRoute>} />
            <Route path="/auditor/dashboard" element={<ProtectedRoute><AuditorRoute><Index /></AuditorRoute></ProtectedRoute>} />
            <Route path="/audit/new" element={<ProtectedRoute><AuditorRoute><NewAudit /></AuditorRoute></ProtectedRoute>} />
            <Route path="/audit/:id" element={<ProtectedRoute><AuditorRoute><AuditDetail /></AuditorRoute></ProtectedRoute>} />
            <Route path="/audit/:id/report" element={<ProtectedRoute><AuditorRoute><AuditReport /></AuditorRoute></ProtectedRoute>} />
            <Route path="/audit/:id/analysis" element={<ProtectedRoute><AuditorRoute><AuditAnalysis /></AuditorRoute></ProtectedRoute>} />
            <Route path="/audit/:id/remediation" element={<ProtectedRoute><AuditorRoute><Remediation /></AuditorRoute></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><AuditorRoute><Settings /></AuditorRoute></ProtectedRoute>} />
            <Route path="/auditee" element={<ProtectedRoute><AuditeeDashboard /></ProtectedRoute>} />
            <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
            <Route path="/" element={<ProtectedRoute><PortalSelect /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
