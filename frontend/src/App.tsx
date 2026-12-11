import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { HazardsListPage } from './pages/hazards/HazardsListPage';
import { IncidentsListPage } from './pages/incidents/IncidentsListPage';
import { TrainingManagementPage } from './pages/training/TrainingManagementPage';
import { CorrectiveActionsPage } from './pages/actions/CorrectiveActionsPage';
import { ComplianceReportPage } from './pages/compliance/ComplianceReportPage';
import { EmployeesPage } from './pages/admin/EmployeesPage';
import { DepartmentsPage } from './pages/admin/DepartmentsPage';
import { UsersPage } from './pages/admin/UsersPage';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Routes inside AppLayout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="hazards" element={<HazardsListPage />} />
              <Route path="incidents" element={<IncidentsListPage />} />
              <Route path="trainings" element={<TrainingManagementPage />} />
              <Route path="actions" element={<CorrectiveActionsPage />} />
              
              {/* Safety Officer & Admin Protected */}
              <Route
                path="compliance"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'safety_officer']}>
                    <ComplianceReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="employees"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'safety_officer']}>
                    <EmployeesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="audit-logs"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'safety_officer']}>
                    <AuditLogsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Only Protected */}
              <Route
                path="departments"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DepartmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />

              {/* General User Profile */}
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;
