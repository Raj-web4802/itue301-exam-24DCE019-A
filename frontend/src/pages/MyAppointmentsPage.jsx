import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    let ignore = false;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${apiUrl}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load');
        }

        const data = await res.json();
        if (!ignore) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      ignore = true;
    };
  }, [apiUrl, token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    try {
      const res = await fetch(`${apiUrl}/appointments/${appointmentNo}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel appointment.');
      }

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) =>
          item.appointmentNo === appointmentNo ? updated : item
        )
      );
    } catch (err) {
      setActionError(err.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div className="page-container">
      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-card">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-value">{appointments.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Upcoming (Booked)</span>
            <span className="stat-value stat-blue">{bookedCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Video Visits</span>
            <span className="stat-value stat-purple">{videoCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <span className="stat-value stat-green">{completedCount}</span>
          </div>
        </div>
      )}

      <div className="page-header">
        <div className="page-header-title">
          <h2>My Appointments</h2>
          <p>
            Showing {filteredAppointments.length} of {appointments.length} bookings
          </p>
        </div>

        <div className="filters-row">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>

          <select
            aria-label="Filter by visit type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Visit Types</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>

          <Link to="/book" className="btn-primary btn-sm" style={{ textDecoration: 'none' }}>
            + New Booking
          </Link>
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <p>Loading your appointments...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <p>No appointments match the selected filters.</p>
          <br />
          <Link
            to="/book"
            className="btn-primary"
            style={{ textDecoration: 'none', display: 'inline-block' }}
          >
            Book a New Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
