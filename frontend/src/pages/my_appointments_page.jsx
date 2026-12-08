import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/appointment_card.jsx';
import { api_url, use_auth } from '../context/auth_context.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = use_auth();
  const navigate = useNavigate();
  const [appointments, set_appointments] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState('');
  const [status_filter, set_status_filter] = useState('All');
  const [type_filter, set_type_filter] = useState('All');

  useEffect(() => {
    async function load_appointments() {
      set_loading(true);
      set_error('');
      try {
        const response = await fetch(`${api_url}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to load your appointments. Please try again.');
        set_appointments(result.data);
      } catch {
        set_error('Unable to load your appointments. Please try again.');
      } finally {
        set_loading(false);
      }
    }
    load_appointments();
  }, [token, logout, navigate]);

  const visible_appointments = useMemo(
    () => appointments.filter((appointment) =>
      (status_filter === 'All' || appointment.status === status_filter) &&
      (type_filter === 'All' || appointment.visitType === type_filter)
    ),
    [appointments, status_filter, type_filter]
  );

  async function cancel_appointment(appointment_no) {
    const appointment = appointments.find((item) => item.appointmentNo === appointment_no);
    if (!appointment) return;
    try {
      const response = await fetch(`${api_url}/appointments/${appointment._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();
      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!response.ok) throw new Error(result.message || 'Unable to cancel appointment.');
      set_appointments((current) => current.map((item) =>
        item._id === result.data._id ? result.data : item
      ));
    } catch (cancel_error) {
      set_error(cancel_error.message);
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">YOUR CARE AT A GLANCE</span>
          <h1>My appointments</h1>
          <p>See what’s coming up and keep track of your visits.</p>
        </div>
        <Link className="button button-primary" to="/book">Book a visit <span aria-hidden="true">→</span></Link>
      </section>
      <section className="appointments-toolbar">
        <div className="results-count">{appointments.length} {appointments.length === 1 ? 'appointment' : 'appointments'}</div>
        <div className="filters">
          <label>Status
            <select value={status_filter} onChange={(event) => set_status_filter(event.target.value)}>
              {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>Visit type
            <select value={type_filter} onChange={(event) => set_type_filter(event.target.value)}>
              <option>All</option><option value="in-person">in-person</option><option value="video">video</option>
            </select>
          </label>
        </div>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <div className="loading-card"><span className="spinner" /> Loading your appointments…</div> : (
        visible_appointments.length ? (
          <section className="appointment-grid" aria-label="Your appointments">
            {visible_appointments.map((appointment) => (
              <AppointmentCard
                key={appointment._id}
                appointmentNo={appointment.appointmentNo}
                doctorName={appointment.doctorId?.name || 'Doctor'}
                date={appointment.date}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
                status={appointment.status}
                fee={appointment.fee}
                onCancel={cancel_appointment}
              />
            ))}
          </section>
        ) : (
          <section className="empty-state">
            <div className="empty-icon">✚</div>
            <h2>{appointments.length ? 'No visits match these filters' : 'Your next visit starts here'}</h2>
            <p>{appointments.length ? 'Try another status or visit type.' : 'When you book a visit, your appointment details will appear here.'}</p>
            {!appointments.length && <Link className="button button-primary" to="/book">Book an appointment</Link>}
          </section>
        )
      )}
    </main>
  );
}
