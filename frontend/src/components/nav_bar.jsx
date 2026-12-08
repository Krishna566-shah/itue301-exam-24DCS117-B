import { Link, NavLink } from 'react-router-dom';
import { use_auth } from '../context/auth_context.jsx';

export default function NavBar() {
  const { token, role, user, logout } = use_auth();

  return (
    <header className="topbar">
      <Link className="brand" to={token ? '/my-appointments' : '/'}>
        <span className="brand-mark">+</span>
        <span>Medi<span>Slot</span></span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        {token ? (
          <>
            {role === 'patient' && (
              <>
                <NavLink to="/book">Book a visit</NavLink>
                <NavLink to="/my-appointments">My appointments</NavLink>
              </>
            )}
            {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
            <span className="welcome-name">Hi, {user?.name?.split(' ')[0]}</span>
            <button className="nav-logout" type="button" onClick={logout}>Sign out</button>
          </>
        ) : (
          <a href="#care">Care made simpler</a>
        )}
      </nav>
    </header>
  );
}
