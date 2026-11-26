import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LotsPage from './pages/LotsPage';
import SlotsPage from './pages/SlotsPage';
import MyReservationsPage from './pages/MyReservationsPage';
import ReportsPage from './pages/ReportsPage';

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />

          <main className="container">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/lots"
                element={
                  <ProtectedRoute>
                    <LotsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/lots/:id/slots"
                element={
                  <ProtectedRoute>
                    <SlotsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyReservationsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/reports"
                element={
                  <ProtectedRoute allowedRoles={['manager', 'admin']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer className="footer">
            ParkEasy &bull; Live Parking Slot Booking
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
