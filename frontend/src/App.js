import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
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

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter basename={process.env.PUBLIC_URL}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/i/:shareId" element={<PublicView />} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/editor/:id" element={<EditorRoute><Editor /></EditorRoute>} />
            <Route path="/invite/:id/guests" element={<Protected><Guests /></Protected>} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-center" richColors closeButton />
      </AuthProvider>
    </div>
  );
}

export default App;
