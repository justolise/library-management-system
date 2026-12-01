import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 1, name: 'Quiet Study Pod A' },
  { id: 2, name: 'Quiet Study Pod B' },
  { id: 3, name: 'Group Collaboration Room 1' },
  { id: 4, name: 'Media & Research Lab' },
  { id: 5, name: 'Reading Terrace Desk' },
];

export default function SpaceBookingPage() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState(DEFAULT_SPACES);
  const [space, setSpace] = useState(String(DEFAULT_SPACES[0].id));
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookings, setBookings] = useState([]);

  const fetchMyBookings = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setBookings(
            data.map((b) => ({
              id: b.id,
              space: b.space?.name || `Space #${b.spaceId}`,
              date: new Date(b.date).toLocaleDateString(),
              startTime: b.startTime,
              endTime: b.endTime,
              status: b.status,
            })),
          );
        }
      }
    } catch {
      // Ignore fetch errors when offline
    }
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/bookings/spaces`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSpaces(data);
          setSpace(String(data[0].id));
        }
      })
      .catch(() => {
        // Fallback to default spaces list when offline
      });
    fetchMyBookings();
    return () => controller.abort();
  }, [fetchMyBookings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);

    if (!space || !date || !startTime || !endTime) {
      setError('Please complete all booking fields.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(space),
          date,
          startTime,
          endTime,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Unable to create booking.');
      }

      const selectedSpace =
        data.space?.name ||
        spaces.find((s) => String(s.id) === String(space))?.name ||
        `Space #${space}`;

      setConfirmation(
        `Reserved ${selectedSpace} on ${date} from ${startTime} to ${endTime}.`,
      );
      await fetchMyBookings();
    } catch (err) {
      setError(err.message || 'Failed to reserve space.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="booking-wrapper">
      <div className="form-card">
        <h1 className="form-title">Book a Study Space</h1>
        <p className="form-subtitle">
          Reserve a quiet pod, collaboration room, or research desk.
        </p>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {confirmation && (
          <div className="form-success" role="status">
            {confirmation}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label htmlFor="booking-space" className="form-label">
              Study Space
            </label>
            <select
              id="booking-space"
              className="form-input"
              value={space}
              onChange={(e) => setSpace(e.target.value)}
              required
            >
              {spaces.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="booking-date" className="form-label">
              Date
            </label>
            <input
              id="booking-date"
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="booking-start" className="form-label">
                Start Time
              </label>
              <input
                id="booking-start"
                type="time"
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="booking-end" className="form-label">
                End Time
              </label>
              <input
                id="booking-end"
                type="time"
                className="form-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-submit"
            disabled={submitting}
          >
            {submitting ? 'Reserving...' : 'Confirm Reservation'}
          </button>
        </form>
      </div>

      {bookings.length > 0 && (
        <div className="bookings-list-card">
          <h2 className="bookings-heading">Your Reservations</h2>
          <ul className="bookings-list">
            {bookings.map((booking) => (
              <li key={booking.id} className="booking-item">
                <div>
                  <span className="booking-item-space">{booking.space}</span>
                  <span className="booking-item-time">
                    {' '}
                    &middot; {booking.date} &middot; {booking.startTime} –{' '}
                    {booking.endTime}
                  </span>
                </div>
                {booking.status && (
                  <span className="admin-status-badge">{booking.status}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
