import { useEffect, useMemo, useState } from 'react';
import { api_url, use_auth } from '../context/auth_context.jsx';

const time_slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = use_auth();
  const [doctors, set_doctors] = useState([]);
  const [form, set_form] = useState({ doctorId: '', date: '', timeSlot: '', visitType: 'in-person' });
  const [loading, set_loading] = useState(true);
  const [submitting, set_submitting] = useState(false);
  const [error, set_error] = useState('');
  const [success, set_success] = useState('');

  useEffect(() => {
    async function load_doctors() {
      try {
        const response = await fetch(`${api_url}/doctors`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Unable to load doctors.');
        set_doctors(result.data.filter((doctor) => doctor.isAvailable));
      } catch (load_error) {
        set_error(load_error.message);
      } finally {
        set_loading(false);
      }
    }
    load_doctors();
  }, []);

  const selected_doctor = doctors.find((doctor) => doctor._id === form.doctorId);
  // Keep the displayed price derived from the form; the API calculates it again when booking.
  const payable_fee = useMemo(() => {
    if (!selected_doctor) return 0;
    return form.visitType === 'video'
      ? Math.round(selected_doctor.consultationFee * 0.8)
      : selected_doctor.consultationFee;
  }, [selected_doctor, form.visitType]);

  function update_field(event) {
    set_form({ ...form, [event.target.name]: event.target.value });
    set_error('');
    set_success('');
  }

  async function submit_booking(event) {
    event.preventDefault();
    set_error('');
    set_success('');
    set_submitting(true);
    try {
      const response = await fetch(`${api_url}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to book this appointment.');
      set_success(`Appointment confirmed: ${result.data.appointmentNo}`);
      set_form({ ...form, date: '', timeSlot: '' });
    } catch (submit_error) {
      set_error(submit_error.message);
    } finally {
      set_submitting(false);
    }
  }

  const minimum_date = new Date().toISOString().slice(0, 10);

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <span className="eyebrow">PLAN YOUR NEXT VISIT</span>
          <h1>Book an appointment</h1>
          <p>Choose a specialist and a time that fits your day.</p>
        </div>
        <div className="heading-stamp"><span>✚</span> Care, made easier</div>
      </section>
      <section className="booking-layout">
        <form className="booking-card" onSubmit={submit_booking}>
          <div className="section-title"><span className="step-number">01</span><div><h2>Visit details</h2><p>Tell us what works best for you.</p></div></div>
          {loading ? <p className="loading-message">Loading available specialists…</p> : (
            <>
              <label htmlFor="doctorId">Choose a doctor</label>
              <select id="doctorId" name="doctorId" value={form.doctorId} onChange={update_field} required>
                <option value="">Select a specialist</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}
                  </option>
                ))}
              </select>
              <div className="form-grid">
                <div>
                  <label htmlFor="date">Appointment date</label>
                  <input id="date" name="date" type="date" min={minimum_date} value={form.date} onChange={update_field} required />
                </div>
                <div>
                  <label htmlFor="timeSlot">Time slot</label>
                  <select id="timeSlot" name="timeSlot" value={form.timeSlot} onChange={update_field} required>
                    <option value="">Select a time</option>
                    {time_slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                </div>
              </div>
              <label htmlFor="visitType">How would you like to meet?</label>
              <select id="visitType" name="visitType" value={form.visitType} onChange={update_field}>
                <option value="in-person">In-person visit</option>
                <option value="video">Video consultation (20% off)</option>
              </select>
            </>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          {success && <p className="success-message" role="status">{success}</p>}
          <button className="button button-primary button-full" type="submit" disabled={loading || submitting || doctors.length === 0}>
            {submitting ? 'Confirming…' : 'Confirm appointment'} <span aria-hidden="true">→</span>
          </button>
        </form>
        <aside className="fee-card">
          <div className="fee-icon">✚</div>
          <span className="eyebrow">YOUR VISIT ESTIMATE</span>
          <h2>Clear pricing,<br />no surprises.</h2>
          <div className="fee-breakdown">
            <div><span>Consultation</span><strong>{selected_doctor ? `₹${selected_doctor.consultationFee}` : '—'}</strong></div>
            {form.visitType === 'video' && selected_doctor && <div><span>Video visit offer</span><strong className="discount">−₹{selected_doctor.consultationFee - payable_fee}</strong></div>}
            <div className="fee-total"><span>Payable fee</span><strong>₹{payable_fee}</strong></div>
          </div>
          <p className="fee-note">Video visits are 20% lower than the in-person consultation fee.</p>
        </aside>
      </section>
    </main>
  );
}
