const status_colors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
};

function format_date(date_value) {
  const date = new Date(date_value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">Appointment number</p>
          <h3>{appointmentNo}</h3>
        </div>
        <span className={`status-pill status-${status_colors[status] || 'grey'}`}>
          {status}
        </span>
      </div>
      <div className="appointment-details">
        <div><span>Doctor</span><strong>{doctorName}</strong></div>
        <div><span>Date</span><strong>{format_date(date)}</strong></div>
        <div><span>Time</span><strong>{timeSlot}</strong></div>
        <div><span>Visit type</span><strong>{visitType === 'video' ? 'Video visit' : 'In-person'}</strong></div>
        <div><span>Fee</span><strong>₹{fee}</strong></div>
      </div>
      <div className="appointment-card-bottom">
        {visitType === 'video' ? <span className="video-tag">VIDEO</span> : <span />}
        {status === 'booked' && (
          <button className="button button-outline button-small" type="button" onClick={() => onCancel(appointmentNo)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
