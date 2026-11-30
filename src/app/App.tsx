import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Layout } from "./components/Layout";
import { AdminLayout } from "./components/AdminLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { AdminLogin } from "./pages/admin/AdminLogin";
import { Dashboard } from "./pages/Dashboard";
import { Profile } from "./pages/Profile";
import { Schemes } from "./pages/Schemes";
import { TrainingInfo } from "./pages/TrainingInfo";
import { Learning } from "./pages/Learning";
import { Quiz } from "./pages/Quiz";
import { Certificate } from "./pages/Certificate";
import { DesignSystem } from "./pages/DesignSystem";

// Admin Pages
import { AdminDashboard } from "./pages/admin/Dashboard";
import { Participants } from "./pages/admin/Participants";
import { AdminSchemes } from "./pages/admin/Schemes";
import { Training } from "./pages/admin/Training";
import { LearningPath } from "./pages/admin/LearningPath";
import { Modules } from "./pages/admin/Modules";
import { Materials } from "./pages/admin/Materials";
import { AdminQuiz } from "./pages/admin/Quiz";
import { AdminCertificates } from "./pages/admin/Certificates";
import { Settings } from "./pages/admin/Settings";
import { Toaster } from "sonner";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login & Register */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Hidden Admin Login */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Design System Showcase */}
        <Route path="/design-system" element={<DesignSystem />} />

        {/* Participant Area with Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Profile />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/schemes"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Schemes />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/training-info"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <TrainingInfo />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/training-info/:id"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <TrainingInfo />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/certificate"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Certificate />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Learning pages */}
        <Route
          path="/learning"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Learning />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/module"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Learning />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute requireRole="participant">
              <Layout>
                <Quiz />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin Area with AdminLayout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireRole={["admin", "mentor"]}>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/participants"
          element={
            <ProtectedRoute requireRole={["admin", "mentor"]}>
              <AdminLayout>
                <Participants />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/schemes"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout>
                <AdminSchemes />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/training"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout>
                <Training />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/learning-path"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout>
                <LearningPath />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/modules"
          element={
            <ProtectedRoute requireRole={["admin", "mentor"]}>
              <AdminLayout>
                <Modules />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/materials"
          element={
            <ProtectedRoute requireRole={["admin", "mentor"]}>
              <AdminLayout>
                <Materials />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/quiz"
          element={
            <ProtectedRoute requireRole={["admin", "mentor"]}>
              <AdminLayout>
                <AdminQuiz />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/certificates"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout>
                <AdminCertificates />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute requireRole="admin">
              <AdminLayout>
                <Settings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
