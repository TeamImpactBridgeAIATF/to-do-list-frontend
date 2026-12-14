import { Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from './components/ui/Toast.jsx'
import GuestRoute from './components/auth/GuestRoute.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import RoleRoute from './components/auth/RoleRoute.jsx'
import AppShell from './components/app/AppShell.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { ADMIN_ROLES } from './config/rbacConfig.js'
import CheckYourEmailPage from './pages/CheckYourEmailPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DevComponentsPage from './pages/DevComponentsPage.jsx'
import ListPage from './pages/ListPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import ResendVerificationPage from './pages/ResendVerificationPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import ChangePasswordPage from './pages/ChangePasswordPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import SystemHealthPage from './pages/SystemHealthPage.jsx'
import ReorderPage from './pages/ReorderPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminConsolePage from './pages/AdminConsolePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// The component gallery is available only while developing (npm run dev).
const devRoutes = import.meta.env.DEV
  ? [<Route key="dev-components" path="/dev/components" element={<DevComponentsPage />} />]
  : []

// Route map:
//   public              /check-your-email, /verify-email, /resend-verification,
//                       /forgot-password, /reset-password, /system/health, the dev gallery
//   guest only          /login, /register, /register/:accountType
//   protected           /dashboard, /lists/:listId, /lists/:listId/reorder,
//                       /profile, /change-password
//   admin only          /admin, /admin/console
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/:accountType" element={<RegisterPage />} />
          </Route>

          <Route path="/check-your-email" element={<CheckYourEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/resend-verification" element={<ResendVerificationPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/system/health" element={<SystemHealthPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/lists/:listId" element={<ListPage />} />
              <Route path="/lists/:listId/reorder" element={<ReorderPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route
                path="/admin"
                element={<RoleRoute roles={ADMIN_ROLES}><AdminDashboardPage /></RoleRoute>}
              />
              <Route
                path="/admin/console"
                element={<RoleRoute roles={ADMIN_ROLES}><AdminConsolePage /></RoleRoute>}
              />
            </Route>
            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>

          {devRoutes}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}
