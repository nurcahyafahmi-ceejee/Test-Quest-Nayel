import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { FullPageLoader } from "@/components/common/FullPageLoader";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import NotFoundPage from "@/pages/NotFoundPage";

// Code-splitting: halaman berat dimuat saat dibutuhkan
const ModuleLevelsPage = lazy(() => import("@/pages/ModuleLevelsPage"));
const QuizPage = lazy(() => import("@/pages/QuizPage"));
const HistoryPage = lazy(() => import("@/pages/HistoryPage"));
const ApprovalsPage = lazy(() => import("@/pages/admin/ApprovalsPage"));
const UsersPage = lazy(() => import("@/pages/admin/UsersPage"));

const App = () => (
  <AuthProvider>
    <TooltipProvider delayDuration={200}>
      <Toaster />
      <BrowserRouter>
        <Suspense fallback={<FullPageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/modules/:moduleId" element={<ModuleLevelsPage />} />
              <Route path="/modules/:moduleId/levels/:level" element={<QuizPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route
                path="/admin/approvals"
                element={
                  <ProtectedRoute role="superadmin">
                    <ApprovalsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute role="superadmin">
                    <UsersPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </AuthProvider>
);

export default App;
