import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/RequireAuth';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { RecordsPage } from './pages/RecordsPage';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route path="/records" element={<RecordsPage />} />
              <Route element={<RequireAuth roles={['analyst', 'admin']} />}>
                <Route path="/dashboard" element={<DashboardPage />} />
              </Route>
              <Route element={<RequireAuth roles={['admin']} />}>
                <Route path="/users" element={<UsersPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/records" replace />} />
          <Route path="*" element={<Navigate to="/records" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
