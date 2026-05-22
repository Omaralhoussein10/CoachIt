import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { MessagesProvider } from "./context/MessagesContext";

// Public
import LandingPage from "./pages/public/LandingPage";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import ForgotPassword from "./pages/public/ForgotPassword";

// Client
import RequestPlan from "./pages/client/RequestPlan";
import MyPlans from "./pages/client/MyPlans";
import Messages from "./pages/client/Messages";
import ClientProfile from "./pages/client/Profile";
import ClientSettings from "./pages/client/ClientSettings";

// Coach
import CoachClients from "./pages/coach/ClientsList";
import ClientRequests from "./pages/coach/ClientRequests";
import ManageClient from "./pages/coach/ManageClient";
import ExerciseLibrary from "./pages/coach/ExerciseLibrary";
import FoodLibrary from "./pages/coach/FoodLibrary";
import DisabledAccounts from "./pages/coach/DisabledAccounts";
import CoachSettings from "./pages/coach/CoachSettings";
import CoachMessages from "./pages/coach/CoachMessages";

function Protected({ children, role }) {
  const { user, loading } = useAuth();
  // Show nothing while verifying token on first load
  if (loading)
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--void)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            color: "var(--electric)",
            fontFamily: "var(--font-display)",
            fontSize: "1.2rem",
            letterSpacing: "2px",
          }}
        >
          ⚡ LOADING...
        </div>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Client */}
      <Route
        path="/client/request"
        element={
          <Protected role="client">
            <RequestPlan />
          </Protected>
        }
      />
      <Route
        path="/client/plans"
        element={
          <Protected role="client">
            <MyPlans />
          </Protected>
        }
      />
      <Route
        path="/client/messages"
        element={
          <Protected role="client">
            <Messages />
          </Protected>
        }
      />
      <Route
        path="/client/profile"
        element={
          <Protected role="client">
            <ClientProfile />
          </Protected>
        }
      />
      <Route
        path="/client/settings"
        element={
          <Protected role="client">
            <ClientSettings />
          </Protected>
        }
      />

      {/* Coach */}
      <Route
        path="/coach/clients"
        element={
          <Protected role="coach">
            <CoachClients />
          </Protected>
        }
      />
      <Route
        path="/coach/requests"
        element={
          <Protected role="coach">
            <ClientRequests />
          </Protected>
        }
      />
      <Route
        path="/coach/manage/:id"
        element={
          <Protected role="coach">
            <ManageClient />
          </Protected>
        }
      />
      <Route
        path="/coach/exercises"
        element={
          <Protected role="coach">
            <ExerciseLibrary />
          </Protected>
        }
      />
      <Route
        path="/coach/food"
        element={
          <Protected role="coach">
            <FoodLibrary />
          </Protected>
        }
      />
      <Route
        path="/coach/disabled"
        element={
          <Protected role="coach">
            <DisabledAccounts />
          </Protected>
        }
      />
      
      <Route
        path="/coach/settings"
        element={
          <Protected role="coach">
            <CoachSettings />
          </Protected>
        }
      />
      <Route
        path="/coach/messages"
        element={
          <Protected role="coach">
            <CoachMessages />
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MessagesProvider>
          <AppRoutes />
        </MessagesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
