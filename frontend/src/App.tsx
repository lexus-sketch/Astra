import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Layout from '@/components/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'

// Public Pages
import HomePage from '@/pages/HomePage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import ContactPage from '@/pages/ContactPage'
import PlansPage from '@/pages/PlansPage'

// Customer Pages
import CustomerDashboard from '@/pages/customer/Dashboard'
import ServerList from '@/pages/customer/ServerList'
import ServerManagement from '@/pages/customer/ServerManagement'
import PaymentsPage from '@/pages/customer/PaymentsPage'

// Admin Pages
import AdminDashboard from '@/pages/admin/Dashboard'
import AdminServers from '@/pages/admin/ServersManagement'
import AdminPayments from '@/pages/admin/PaymentApproval'
import AdminSettings from '@/pages/admin/Settings'
import PterodactylStatus from '@/pages/admin/PterodactylStatus'

function App() {
  const { user } = useAuthStore()

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/plans" element={<PlansPage />} />

        {/* Customer Routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute
              requiredRole="customer"
              element={<CustomerDashboard />}
            />
          }
        />
        <Route
          path="/customer/servers"
          element={
            <ProtectedRoute requiredRole="customer" element={<ServerList />} />
          }
        />
        <Route
          path="/customer/servers/:id"
          element={
            <ProtectedRoute
              requiredRole="customer"
              element={<ServerManagement />}
            />
          }
        />
        <Route
          path="/customer/payments"
          element={
            <ProtectedRoute
              requiredRole="customer"
              element={<PaymentsPage />}
            />
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin" element={<AdminDashboard />} />
          }
        />
        <Route
          path="/admin/servers"
          element={
            <ProtectedRoute requiredRole="admin" element={<AdminServers />} />
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute requiredRole="admin" element={<AdminPayments />} />
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute requiredRole="admin" element={<AdminSettings />} />
          }
        />
        <Route
          path="/admin/pterodactyl"
          element={
            <ProtectedRoute requiredRole="admin" element={<PterodactylStatus />} />
          }
        />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
