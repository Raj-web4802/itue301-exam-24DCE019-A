import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const endpoint = isRegister ? `${apiUrl}/auth/register` : `${apiUrl}/auth/login`;
      const payload = isRegister
        ? { name, email, password, phone }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isRegister) {
        setIsRegister(false);
        setPassword('');
        setSuccessMsg('Account created! Please sign in with your credentials.');
      } else {
        login(data.user, data.token);
        if (data.user?.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="auth-wrapper">
        <section className="auth-hero">
          <div>
            <span className="auth-hero-badge">Multi-Speciality Clinic</span>
            <h1>Seamless Clinic Appointments, Zero Double-Booking.</h1>
            <p>
              Book in-person or video consultations in seconds, track your visit
              status in real time, and save 20% on video visits.
            </p>
          </div>
          <ul className="auth-features">
            <li>
              <span className="feature-dot" />
              Instant slot availability &amp; conflict protection
            </li>
            <li>
              <span className="feature-dot" />
              20% off consultation fee for Video visits
            </li>
            <li>
              <span className="feature-dot" />
              Live visit tracking from booking to completion
            </li>
          </ul>
        </section>

        <section className="card auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => {
                setIsRegister(false);
                setError('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => {
                setIsRegister(true);
                setError('');
                setSuccessMsg('');
              }}
            >
              Register
            </button>
          </div>

          <h2 className="card-title">
            {isRegister ? 'Create Patient Account' : 'Welcome Back'}
          </h2>
          <p className="subtitle">
            {isRegister
              ? 'Register as a patient to book your clinic slot.'
              : 'Sign in to view or book your MediSlot appointments.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Aarav Patel"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number (10 digits)</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    pattern="\d{10}"
                    placeholder="9876543210"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? 'Please wait...'
                : isRegister
                  ? 'Create Patient Account'
                  : 'Sign In to MediSlot'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
