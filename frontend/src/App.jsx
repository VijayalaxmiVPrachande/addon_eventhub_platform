import { Routes, Route, Navigate } from "react-router-dom";
import PublicHome from "./pages/PublicHome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import EventForm from "./pages/EventForm";
import EventWorkspace from "./pages/EventWorkspace";
import EventPreview from "./pages/EventPreview";
import PublicEventPage from "./pages/PublicEventPage";
import RegistrationConfirmation from "./pages/RegistrationConfirmation";
import AdminDashboard from "./pages/AdminDashboard";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/event/:slug" element={<PublicEventPage />} />
      <Route path="/event/:slug/confirmation" element={<RegistrationConfirmation />} />
      <Route element={<ProtectedRoute role="ORG"><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/new" element={<EventForm />} />
        <Route path="/events/:id" element={<EventWorkspace />} />
        <Route path="/events/:id/edit" element={<EventForm />} />
      </Route>
      <Route element={<ProtectedRoute role="ADMIN"><Layout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
      <Route path="/events/:id/preview" element={<ProtectedRoute role="ORG"><EventPreview /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}