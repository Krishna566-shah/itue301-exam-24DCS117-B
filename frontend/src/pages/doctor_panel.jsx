export default function DoctorPanel() {
  return (
    <main className="page-shell doctor-panel">
      <section className="page-heading">
        <div>
          <span className="eyebrow">CLINIC WORKSPACE</span>
          <h1>Doctor panel</h1>
          <p>Welcome to your MediSlot care-team workspace.</p>
        </div>
      </section>
      <section className="doctor-placeholder">
        <div className="empty-icon">✚</div>
        <h2>Visit status updates</h2>
        <p>Your appointment status tools will appear here.</p>
        <span className="status-pill status-teal">Doctor access enabled</span>
      </section>
    </main>
  );
}
