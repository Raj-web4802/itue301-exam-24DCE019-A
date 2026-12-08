export default function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <h2 className="card-title">Doctor Panel</h2>
        <p className="subtitle">
          Manage patient visit progression and clinic availability.
        </p>

        <div className="placeholder-box">
          <p>
            <strong>Visit Status Workflow</strong>
          </p>
          <div className="workflow-steps">
            <span className="workflow-badge">booked</span>
            <span>→</span>
            <span className="workflow-badge">checked-in</span>
            <span>→</span>
            <span className="workflow-badge">in-consultation</span>
            <span>→</span>
            <span className="workflow-badge">completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
