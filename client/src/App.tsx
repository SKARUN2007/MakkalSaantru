import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { CivicAssistantWidget } from './components/CivicAssistantWidget';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TamilNaduBackground } from './components/TamilNaduBackground';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import { LandingPage } from './pages/LandingPage';
import { User } from './types';

// Route-level code splitting for fast initial load
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const TransparencyLedgerPage = lazy(() => import('./pages/TransparencyLedgerPage').then((m) => ({ default: m.TransparencyLedgerPage })));
const TrackCasePage = lazy(() => import('./pages/TrackCasePage').then((m) => ({ default: m.TrackCasePage })));
const CitizenDashboard = lazy(() => import('./pages/CitizenDashboard').then((m) => ({ default: m.CitizenDashboard })));
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage').then((m) => ({ default: m.ProjectDetailsPage })));
const VerificationPage = lazy(() => import('./pages/VerificationPage').then((m) => ({ default: m.VerificationPage })));
const MySubmissionsPage = lazy(() => import('./pages/MySubmissionsPage').then((m) => ({ default: m.MySubmissionsPage })));
const QRResolvePage = lazy(() => import('./pages/QRResolvePage').then((m) => ({ default: m.QRResolvePage })));
const AdminQRPage = lazy(() => import('./pages/AdminQRPage').then((m) => ({ default: m.AdminQRPage })));
const AuthorityDashboard = lazy(() => import('./pages/AuthorityDashboard').then((m) => ({ default: m.AuthorityDashboard })));
const AuthorityTrustViewPage = lazy(() => import('./pages/AuthorityTrustViewPage').then((m) => ({ default: m.AuthorityTrustViewPage })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const PendingReportsPage = lazy(() => import('./pages/PendingReportsPage').then((m) => ({ default: m.PendingReportsPage })));
const ProjectIntelligencePage = lazy(() => import('./pages/ProjectIntelligencePage').then((m) => ({ default: m.ProjectIntelligencePage })));
const MyAssignedCasesPage = lazy(() => import('./pages/MyAssignedCasesPage').then((m) => ({ default: m.MyAssignedCasesPage })));
const AdminAuditPage = lazy(() => import('./pages/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage })));
const AdminSecurityPage = lazy(() => import('./pages/AdminSecurityPage').then((m) => ({ default: m.AdminSecurityPage })));
const ReportCivicIssuePage = lazy(() => import('./pages/ReportCivicIssuePage').then((m) => ({ default: m.ReportCivicIssuePage })));
const MyCivicReportsPage = lazy(() => import('./pages/MyCivicReportsPage').then((m) => ({ default: m.MyCivicReportsPage })));
const AdminAuthoritiesPage = lazy(() => import('./pages/AdminAuthoritiesPage').then((m) => ({ default: m.AdminAuthoritiesPage })));
const CivicIntelligenceMapPage = lazy(() => import('./pages/CivicIntelligenceMapPage').then((m) => ({ default: m.CivicIntelligenceMapPage })));
const InspectorRoutePlannerPage = lazy(() => import('./pages/InspectorRoutePlannerPage').then((m) => ({ default: m.InspectorRoutePlannerPage })));
const MyInspectionRoutesPage = lazy(() => import('./pages/MyInspectionRoutesPage').then((m) => ({ default: m.MyInspectionRoutesPage })));
const InspectionRouteHistoryPage = lazy(() => import('./pages/InspectionRouteHistoryPage').then((m) => ({ default: m.InspectionRouteHistoryPage })));
const ContractorDashboard = lazy(() => import('./pages/ContractorDashboard').then((m) => ({ default: m.ContractorDashboard })));
const ContractorProgressUploadPage = lazy(() => import('./pages/ContractorProgressUploadPage').then((m) => ({ default: m.ContractorProgressUploadPage })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="container" style={{ padding: '4rem 1.5rem' }}>
    <div className="skeleton-shimmer" style={{ height: '240px', borderRadius: '16px' }} />
  </div>
);

export const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('makkalsaantru_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLoginSuccess = (loggedInUser: User, token: string) => {
    setUser(loggedInUser);
    localStorage.setItem('makkalsaantru_user', JSON.stringify(loggedInUser));
    localStorage.setItem('makkalsaantru_token', token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('makkalsaantru_user');
    localStorage.removeItem('makkalsaantru_token');
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <Router>
          <ScrollToTop />
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <TamilNaduBackground />
            <Navbar
              userRole={user?.role}
              onLogout={handleLogout}
              onOpenSearch={() => setPaletteOpen(true)}
            />
            <NetworkStatusBanner />
            <main style={{ flex: 1, position: 'relative', zIndex: 1 }}>
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/track" element={<TrackCasePage />} />
                  <Route path="/transparency" element={<TransparencyLedgerPage />} />
                  <Route path="/login" element={<LoginPage onLoginSuccess={handleLoginSuccess} />} />
                  <Route path="/contractor" element={<ContractorDashboard />} />
                  <Route path="/contractor/projects/:id/progress/new" element={<ContractorProgressUploadPage />} />
                  <Route path="/citizen" element={<CitizenDashboard />} />
                  <Route path="/citizen/report" element={<ReportCivicIssuePage />} />
                  <Route path="/citizen/reports" element={<MyCivicReportsPage />} />
                  <Route path="/citizen/pending" element={<PendingReportsPage />} />
                  <Route path="/citizen/projects/:id" element={<ProjectDetailsPage />} />
                  <Route path="/citizen/projects/:id/verify" element={<VerificationPage />} />
                  <Route path="/citizen/submissions" element={<MySubmissionsPage />} />
                  <Route path="/citizen/qr-resolve" element={<QRResolvePage />} />
                  <Route path="/authority" element={<AuthorityDashboard />} />
                  <Route path="/authority/civic-map" element={<CivicIntelligenceMapPage />} />
                  <Route path="/authority/inspection-routes" element={<InspectorRoutePlannerPage />} />
                  <Route path="/authority/my-routes" element={<MyInspectionRoutesPage />} />
                  <Route path="/authority/inspection-routes/history" element={<InspectionRouteHistoryPage />} />
                  <Route path="/authority/projects/:id" element={<ProjectIntelligencePage />} />
                  <Route path="/authority/evidence/:id" element={<AuthorityTrustViewPage />} />
                  <Route path="/authority/my-cases" element={<MyAssignedCasesPage />} />
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/authorities" element={<AdminAuthoritiesPage />} />
                  <Route path="/admin/projects/:id/verification-code" element={<AdminQRPage />} />
                  <Route path="/admin/audit" element={<AdminAuditPage />} />
                  <Route path="/admin/security" element={<AdminSecurityPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
              </ErrorBoundary>
            </main>
            <Footer />
            <CommandPalette
              isOpen={paletteOpen}
              onClose={() => setPaletteOpen(false)}
              onLoginSuccess={handleLoginSuccess}
            />
            <ScrollToTopButton />
            <CivicAssistantWidget />
          </div>
        </Router>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
