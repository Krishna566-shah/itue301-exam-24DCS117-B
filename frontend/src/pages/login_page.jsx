import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { use_auth, api_url } from '../context/auth_context.jsx';

export default function LoginPage() {
  const { login, save_auth } = use_auth();
  const navigate = useNavigate();
  const [register_mode, set_register_mode] = useState(false);
  const [form, set_form] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, set_error] = useState('');
  const [loading, set_loading] = useState(false);

  function update_field(event) {
    set_form({ ...form, [event.target.name]: event.target.value });
  }

  async function submit_form(event) {
    event.preventDefault();
    set_error('');
    set_loading(true);
    try {
      if (register_mode) {
        const response = await fetch(`${api_url}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to create account.');
        save_auth(result);
        navigate('/book');
      } else {
        await login(form.email, form.password);
        navigate('/my-appointments');
      }
    } catch (submit_error) {
      set_error(submit_error.message);
    } finally {
      set_loading(false);
    }
  }

  return (
    <main className="login-layout">
      <section className="welcome-panel" id="care">
        <div className="welcome-content">
          <span className="welcome-label"><span className="pulse-dot" /> YOUR CARE, IN GOOD HANDS</span>
          <h1>Better care starts with a <em>simple booking.</em></h1>
          <p>Find the right specialist, choose a time that works, and keep every visit in one calm, clear place.</p>
          <div className="welcome-stat-row">
            <div><strong>8</strong><span>Daily time slots</span></div>
            <div><strong>3+</strong><span>Specialities</span></div>
            <div><strong>1 place</strong><span>For your care</span></div>
          </div>
          <div className="decorative-orbit orbit-one" />
          <div className="decorative-orbit orbit-two" />
        </div>
      </section>
      <section className="login-panel">
        <div className="form-card">
          <div className="form-icon">✚</div>
          <p className="eyebrow">WELCOME TO MEDISLOT</p>
          <h2>{register_mode ? 'Create your account' : 'Welcome back'}</h2>
          <p className="form-subtitle">{register_mode ? 'A few details and you’re ready to book.' : 'Sign in to manage your visits and appointments.'}</p>
          <form onSubmit={submit_form}>
            {register_mode && (
              <>
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" value={form.name} onChange={update_field} placeholder="e.g. Priya Patel" required maxLength={100} />
                <label htmlFor="phone">10-digit phone number</label>
                <input id="phone" name="phone" value={form.phone} onChange={update_field} placeholder="9876543210" inputMode="numeric" pattern="[0-9]{10}" required />
              </>
            )}
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" value={form.email} onChange={update_field} placeholder="you@example.com" required />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} onChange={update_field} placeholder="At least 8 characters" minLength={8} required />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary button-full" disabled={loading} type="submit">
              {loading ? 'Please wait…' : register_mode ? 'Create account' : 'Sign in'}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>
          <p className="switch-mode">
            {register_mode ? 'Already have an account?' : 'New to MediSlot?'}{' '}
            <button type="button" onClick={() => { set_register_mode(!register_mode); set_error(''); }}>
              {register_mode ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="secure-note"><span>♧</span> Your health information is kept private and secure.</p>
        </div>
      </section>
    </main>
  );
}
