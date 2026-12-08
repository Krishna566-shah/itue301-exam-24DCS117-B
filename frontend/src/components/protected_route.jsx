import { Navigate, Outlet } from 'react-router-dom';
import { use_auth } from '../context/auth_context.jsx';

export default function ProtectedRoute({ allowed_roles }) {
  const { token, role } = use_auth();

  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (allowed_roles && !allowed_roles.includes(role)) {
    const redirect_path = role === 'doctor'
      ? '/doctor'
      : role === 'patient'
        ? '/my-appointments'
        : '/';
    return <Navigate to={redirect_path} replace />;
  }
  return <Outlet />;
}
