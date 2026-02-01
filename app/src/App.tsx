import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { Layout } from '@/components/Layout';
import { Hero } from '@/sections/Hero';
import { AgentsShowcase } from '@/sections/AgentsShowcase';
import { WorkflowsShowcase } from '@/sections/WorkflowsShowcase';
import { DashboardPreview } from '@/sections/DashboardPreview';
import { IntegrationsSection } from '@/sections/IntegrationsSection';
import { PricingSection } from '@/sections/PricingSection';
import { BusinessStrategy } from '@/sections/BusinessStrategy';
import { CTASection } from '@/sections/CTASection';
import { Footer } from '@/sections/Footer';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Dashboard } from '@/pages/Dashboard';
import { Settings } from '@/pages/Settings';
import { Agents } from '@/pages/Agents';
import { Workflows } from '@/pages/Workflows';
import { Executions } from '@/pages/Executions';
import { ExecutionDetails } from '@/pages/ExecutionDetails';
import { Repositories } from '@/pages/Repositories';

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navigation />
      
      <main>
        <Hero />
        
        <div id="agents">
          <AgentsShowcase />
        </div>
        
        <div id="workflows">
          <WorkflowsShowcase />
        </div>
        
        <div id="dashboard">
          <DashboardPreview />
        </div>
        
        <div id="integrations">
          <IntegrationsSection />
        </div>
        
        <div id="pricing">
          <PricingSection />
        </div>
        
        <div id="strategy">
          <BusinessStrategy />
        </div>
        
        <CTASection />
      </main>
      
      <Footer />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return <Layout>{children}</Layout>;
}

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/agents" element={
        <ProtectedRoute>
          <Agents />
        </ProtectedRoute>
      } />
      <Route path="/workflows" element={
        <ProtectedRoute>
          <Workflows />
        </ProtectedRoute>
      } />
      <Route path="/executions" element={
        <ProtectedRoute>
          <Executions />
        </ProtectedRoute>
      } />
      <Route path="/executions/:id" element={
        <ProtectedRoute>
          <ExecutionDetails />
        </ProtectedRoute>
      } />
      <Route path="/repositories" element={
        <ProtectedRoute>
          <Repositories />
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
