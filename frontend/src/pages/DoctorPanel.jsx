export default function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <div className="doctor-panel-header">
          <div>
            <span className="nav-role-badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
              Lazy-Loaded Route
            </span>
            <h2 className="card-title" style={{ marginTop: '0.5rem' }}>
              Doctor Panel
            </h2>
            <p className="subtitle" style={{ marginBottom: 0 }}>
              Manage patient visit progression and clinic availability.
            </p>
          </div>
        </div>

        <div className="placeholder-box" style={{ marginTop: '1.5rem' }}>
          <p>
            <strong>Clinic Visit Status Progression</strong>
          </p>
          <p style={{ fontSize: '0.88rem', color: '#64748b', marginTop: '0.35rem' }}>
            Forward-only status updates via <code>PATCH /api/v1/appointments/:id/status</code>
          </p>
          <div className="workflow-steps">
            <span className="workflow-badge">1. booked</span>
            <span>→</span>
            <span className="workflow-badge">2. checked-in</span>
            <span>→</span>
            <span className="workflow-badge">3. in-consultation</span>
            <span>→</span>
            <span className="workflow-badge">4. completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
