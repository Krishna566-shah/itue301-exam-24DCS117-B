import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const api_url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function read_saved_auth() {
  try {
    return JSON.parse(localStorage.getItem('medislot_auth')) || {};
  } catch (error) {
    console.warn('[AUTH] Stored session data could not be read.', error);
    localStorage.removeItem('medislot_auth');
    return {};
  }
}

export function AuthProvider({ children }) {
  const saved_auth = read_saved_auth();
  const [user, set_user] = useState(saved_auth.user || null);
  const [token, set_token] = useState(saved_auth.token || '');
  const [role, set_role] = useState(saved_auth.role || saved_auth.user?.role || '');

  async function login(email, password) {
    const response = await fetch(`${api_url}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || 'Unable to sign in.');
    }

    const auth_data = { user: result.user, token: result.token, role: result.user.role };
    localStorage.setItem('medislot_auth', JSON.stringify(auth_data));
    set_user(auth_data.user);
    set_token(auth_data.token);
    set_role(auth_data.role);
    return result;
  }

  function save_auth(auth_data) {
    const next_auth = {
      user: auth_data.user,
      token: auth_data.token,
      role: auth_data.user.role
    };
    localStorage.setItem('medislot_auth', JSON.stringify(next_auth));
    set_user(next_auth.user);
    set_token(next_auth.token);
    set_role(next_auth.role);
  }

  function logout() {
    localStorage.removeItem('medislot_auth');
    set_user(null);
    set_token('');
    set_role('');
  }

  const value = useMemo(
    () => ({ user, token, role, login, logout, save_auth }),
    [user, token, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function use_auth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('use_auth must be used inside AuthProvider.');
  }
  return context;
}

export { api_url };
