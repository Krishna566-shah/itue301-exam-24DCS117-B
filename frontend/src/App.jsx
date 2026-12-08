import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/nav_bar.jsx';
import ProtectedRoute from './components/protected_route.jsx';
import BookAppointmentPage from './pages/book_appointment_page.jsx';
import LoginPage from './pages/login_page.jsx';
import MyAppointmentsPage from './pages/my_appointments_page.jsx';

const DoctorPanel = lazy(() => import('./pages/doctor_panel.jsx'));

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route element={<ProtectedRoute allowed_roles={['patient']} />}>
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />
        </Route>
        <Route element={<ProtectedRoute allowed_roles={['doctor']} />}>
          <Route
            path="/doctor"
            element={
              <Suspense fallback={<main className="page-shell loading-card">Loading doctor tools…</main>}>
                <DoctorPanel />
              </Suspense>
            }
          />
        </Route>
        <Route path="*" element={<main className="page-shell"><h1>Page not found</h1></main>} />
      </Routes>
      <footer className="site-footer">
        <span>✚ MediSlot</span>
        <span>Thoughtful care, one visit at a time.</span>
      </footer>
    </>
  );
}
