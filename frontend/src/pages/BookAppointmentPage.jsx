import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    let ignore = false;
    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const res = await fetch(`${apiUrl}/doctors`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load doctors');
        if (!ignore) {
          const list = data.doctors || data.data || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load doctors.');
      } finally {
        if (!ignore) setLoadingDoctors(false);
      }
    }
    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, [apiUrl]);

  // Derived during render from selected doctor and visit type (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const baseFee = selectedDoctor ? selectedDoctor.consultationFee : 0;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(baseFee * 0.8)
      : baseFee
    : 0;
  const discountAmount = baseFee - payableFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      const apptNo = data.appointment?.appointmentNo || data.appointmentNo;
      setSuccessMsg(`Appointment confirmed! Reference No: ${apptNo}`);
    } catch (err) {
      setError(err.message || 'Could not book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="booking-layout">
        <section className="card">
          <h2 className="card-title">Book an Appointment</h2>
          <p className="subtitle">
            Choose your specialist, preferred date, and 30-minute clinic slot.
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          {loadingDoctors ? (
            <div className="loading-box">
              <div className="spinner" />
              <p>Loading available specialists...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              <div className="form-group">
                <label htmlFor="doctor">Select Specialist</label>
                <select
                  id="doctor"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">-- Choose a specialist --</option>
                  {doctors.map((doc) => (
                    <option
                      key={doc._id}
                      value={doc._id}
                      disabled={!doc.isAvailable}
                    >
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date">Appointment Date</label>
                <input
                  id="date"
                  type="date"
                  min={todayStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Time Slot (30 min)</label>
                <div className="slot-grid" role="group" aria-label="Time Slot">
                  {ALLOWED_TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Visit Type</label>
                <div className="visit-type-grid" role="group" aria-label="Visit Type">
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                    onClick={() => setVisitType('in-person')}
                  >
                    <span className="visit-option-title">In-Person Visit</span>
                    <span className="visit-option-sub">Standard clinic consultation</span>
                  </button>
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                    onClick={() => setVisitType('video')}
                  >
                    <span className="visit-option-title">Video Consultation</span>
                    <span className="visit-option-sub">Save 20% on consultation fee</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Slot...' : 'Confirm Booking'}
              </button>
            </form>
          )}
        </section>

        <aside className="card summary-card">
          <h3 className="card-title">Booking Summary</h3>
          <p className="subtitle">Live fee calculation</p>

          <div className="summary-row">
            <span>Specialist</span>
            <strong>{selectedDoctor ? selectedDoctor.name : 'Not selected'}</strong>
          </div>
          <div className="summary-row">
            <span>Department</span>
            <strong>{selectedDoctor ? selectedDoctor.specialization : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Date</span>
            <strong>{date || '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Time Slot</span>
            <strong>{timeSlot}</strong>
          </div>
          <div className="summary-row">
            <span>Visit Type</span>
            <strong>{visitType === 'video' ? 'Video (20% off)' : 'In-Person'}</strong>
          </div>
          <div className="summary-row">
            <span>Base Consultation Fee</span>
            <strong>₹{baseFee}</strong>
          </div>
          {visitType === 'video' && discountAmount > 0 && (
            <div className="summary-row discount-row">
              <span>Video Visit Discount (20%)</span>
              <strong>-₹{discountAmount}</strong>
            </div>
          )}

          <div className="fee-banner">
            <span>Payable fee:</span>
            <span className="fee-amount">₹{payableFee}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
