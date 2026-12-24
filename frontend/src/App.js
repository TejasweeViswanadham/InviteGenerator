import { useEffect, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import { routerBasename } from "@/lib/appPath";
import { trackEvent, trackPageView } from "@/lib/analytics";
import AnalyticsConsentBanner from "@/components/AnalyticsConsentBanner";
import { AuthProvider, useAuth } from "@/lib/auth.jsx";
import { DRAFT_ID } from "@/lib/draft";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Templates from "@/pages/Templates";
import Editor from "@/pages/Editor";
import PublicView from "@/pages/PublicView";
import Guests from "@/pages/Guests";
import AudienceLanding from "@/pages/AudienceLanding";
import InstagramKit from "@/pages/InstagramKit";
import QuickStart from "@/pages/QuickStart";
import Workspaces from "@/pages/Workspaces";
import ClientReview from "@/pages/ClientReview";
import OrderPage from "@/pages/OrderPage";
import OurWork from "@/pages/OurWork";
import OurWorkView from "@/pages/OurWorkView";
import Collections, { CollectionPage } from "@/pages/Collections";
import DesignPreview from "@/pages/DesignPreview";
import NotFound from "@/pages/NotFound";

function Protected({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

// Visitors may design a draft (/editor/draft) without an account; every
// other invitation needs a signed-in owner.
function EditorRoute({ children }) {
  const { id } = useParams();
  if (id === DRAFT_ID) return children;
  return <Protected>{children}</Protected>;
}

// Login/register pages: send already-signed-in users straight in.
function GuestOnly({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />;
  return children;
}

function RouteAnalytics() {
  const location = useLocation();
  const previousPath = useRef("");

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    trackPageView();
    if (location.pathname === "/") {
      trackEvent("landing_page_view", { source: "route", audience: "all" });
    }
  }, [location.pathname]);

  return null;
}

function AppShell() {
  return (
    <>
      <RouteAnalytics />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/i/:shareId" element={<PublicView />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/quick-start" element={<QuickStart />} />
        <Route path="/instagram-kit" element={<InstagramKit />} />
        <Route path="/workspaces" element={<Protected><Workspaces /></Protected>} />
        <Route path="/client-review/:token" element={<ClientReview />} />
        <Route path="/order" element={<OrderPage />} />
        <Route path="/our-work" element={<OurWork />} />
        <Route path="/our-work/:id" element={<OurWorkView />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:id" element={<CollectionPage />} />
        <Route path="/designs/:tplId" element={<DesignPreview />} />
        <Route path="/indian-wedding-invitations" element={<AudienceLanding page="indian" />} />
        <Route path="/telugu-wedding-invitations" element={<AudienceLanding page="telugu" />} />
        <Route path="/tamil-wedding-invitations" element={<AudienceLanding page="tamil" />} />
        <Route path="/hindi-wedding-invitations" element={<AudienceLanding page="hindi" />} />
        <Route path="/nikah-invitations" element={<AudienceLanding page="nikah" />} />
        <Route path="/celebration-invitations" element={<AudienceLanding page="celebrations" />} />
        <Route path="/wedding-professionals" element={<AudienceLanding page="professionals" />} />
        <Route path="/editor/:id" element={<EditorRoute><Editor /></EditorRoute>} />
        <Route path="/invite/:id/guests" element={<Protected><Guests /></Protected>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AnalyticsConsentBanner />
    </>
  );
}

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter basename={routerBasename()}>
          <AppShell />
        </BrowserRouter>
        <Toaster position="top-center" richColors closeButton />
      </AuthProvider>
    </div>
  );
}

export default App;
