import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from '@/components/ui/sonner';
import { store } from '@/store';
import { queryClient } from '@/lib/react-query';

// Auth components
import { ProtectedRoute, PublicRoute } from '@/components/auth/ProtectedRoute';
import LoginPage from '@/pages/auth/LoginPage';

// Layout
import DashboardLayout from '@/layouts/DashboardLayout';

// Pages
import DashboardPage from '@/pages/dashboard/DashboardPage';
import EmployeesPage from '@/pages/employees/EmployeesPage';
import AddEditEmployeePage from '@/pages/employees/AddEditEmployeePage';
import AttendancePage from '@/pages/attendance/AttendancePage';
import LeavePage from '@/pages/leave/LeavePage';
import PayrollPage from '@/pages/payroll/PayrollPage';
import PfEsicPage from '@/pages/pf-esic/PfEsicPage';
import TicketsPage from '@/pages/tickets/TicketsPage';
import SettingsPage from '@/pages/settings/SettingsPage';

function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="employees" element={<EmployeesPage />} />
              <Route path="employees/new" element={<AddEditEmployeePage />} />
              <Route path="employees/:id" element={<AddEditEmployeePage />} />
              <Route path="employees/:id/edit" element={<AddEditEmployeePage />} />
              <Route path="attendance" element={<AttendancePage />} />
              <Route path="leave" element={<LeavePage />} />
              <Route path="payroll" element={<PayrollPage />} />
              <Route path="pf-esic" element={<PfEsicPage />} />
              <Route path="tickets" element={<TicketsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>

        <Toaster position="top-right" richColors />
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </Provider>
  );
}

export default App;