import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/employees/EmployeesPage';
import EmployeeDetailPage from './pages/employees/EmployeeDetailPage';
import DepartmentsPage from './pages/departments/DepartmentsPage';
import AttendancePage from './pages/attendance/AttendancePage';
import PerformancePage from './pages/performance/PerformancePage';
import ReportsPage from './pages/reports/ReportsPage';
import MyAttendancePage from './pages/MyAttendancePage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function RequireRole({ allowed, children }: { allowed: string[]; children: React.ReactNode }) {
  const { user } = useAuth();
  return user && allowed.includes(user.role) ? <>{children}</> : <Navigate to="/my-attendance" replace />;
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  // After login, redirect employees straight to their attendance page
  const defaultHome = user?.role === 'Employee' ? '/my-attendance' : '/';

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to={defaultHome} replace /> : <LoginPage />} />

      {/* Employee-only standalone page (no sidebar) */}
      <Route path="/my-attendance" element={<RequireAuth><MyAttendancePage /></RequireAuth>} />

      {/* Main app (Admin / HR / Manager) */}
      <Route element={<RequireAuth><RequireRole allowed={['Admin', 'HR']}><Layout /></RequireRole></RequireAuth>}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeesPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/performance" element={<PerformancePage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? defaultHome : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { fontSize: '14px' } }} />
      </AuthProvider>
    </BrowserRouter>
  );
}
