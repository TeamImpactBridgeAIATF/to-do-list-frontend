import { Navigate, Route, Routes } from 'react-router'
import { ToastProvider } from './components/ui/Toast.jsx'
import CheckYourEmailPage from './pages/CheckYourEmailPage.jsx'
import DashboardPlaceholderPage from './pages/DashboardPlaceholderPage.jsx'
import DevComponentsPage from './pages/DevComponentsPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

// The component gallery is available only while developing (npm run dev).
const devRoutes = import.meta.env.DEV
  ? [<Route key="dev-components" path="/dev/components" element={<DevComponentsPage />} />]
  : []

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register/:accountType" element={<RegisterPage />} />
        <Route path="/check-your-email" element={<CheckYourEmailPage />} />
        <Route path="/dashboard" element={<DashboardPlaceholderPage />} />
        {devRoutes}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </ToastProvider>
  )
}
