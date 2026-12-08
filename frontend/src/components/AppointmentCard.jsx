const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', borderColor: '#bfdbfe' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e', borderColor: '#99f6e4' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c', borderColor: '#fed7aa' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', borderColor: '#e5e7eb' },
};

function formatDateDDMMYYYY(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;

  return (
    <article
      className="appointment-card"
      style={{ borderTop: `4px solid ${badgeStyle.color}` }}
    >
      <div className="card-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="card-badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            <span className="status-dot" />
            {status}
          </span>
        </div>
      </div>

      <div className="card-doctor-row">
        <div className="doctor-avatar" aria-hidden="true">
          {doctorName ? doctorName.replace(/^Dr\.\s*/i, '').charAt(0) : 'D'}
        </div>
        <div>
          <div className="card-doctor">{doctorName}</div>
          <div className="card-doctor-sub">
            {visitType === 'video' ? 'Online Video Consultation' : 'In-Clinic Consultation'}
          </div>
        </div>
      </div>

      <div className="card-meta-grid">
        <div className="meta-item">
          <span className="meta-label">Date</span>
          <span className="meta-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Time Slot</span>
          <span className="meta-value">{timeSlot}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Visit Type</span>
          <span className="meta-value">{visitType}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Fee</span>
          <span className="meta-value fee-highlight">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
