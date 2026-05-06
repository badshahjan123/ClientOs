import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout'
import { Dashboard } from './pages/Dashboard'
import Projects from './pages/Projects'
import Clients from './pages/Clients'
import Tasks from './pages/Tasks'
import { Activity } from './pages/Activity'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import Invoices from './pages/Invoices'
import Products from './pages/Products'
import Target from './pages/Target'

// Auth Pages
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'
import { ForgotPassword } from './pages/ForgotPassword'
import { ResetPassword } from './pages/ResetPassword'
import { AcceptInvite } from './pages/AcceptInvite'

import { Navigate, Outlet } from 'react-router-dom'

interface ProtectedRouteProps {
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const token = localStorage.getItem('clientos_token')
  const userRole = localStorage.getItem('clientos_user_role') || 'Admin'

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />

        {/* Dashboard Routes */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          
          {/* General/Reader Access */}
          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Manager', 'Developer', 'Viewer']} />}>
            <Route path="/projects" element={<Projects />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/products" element={<Products />} />
            <Route path="/target" element={<Target />} />
          </Route>

          {/* Admin/Manager Access */}
          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Manager']} />}>
            <Route path="/clients" element={<Clients />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>

          {/* Admin Only Access */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/settings" element={<Settings />} />
            <Route path="/invoices" element={<Invoices />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
