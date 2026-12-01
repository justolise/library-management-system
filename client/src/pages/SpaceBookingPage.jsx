import { useState } from 'react';

const SPACES = [
  'Quiet Study Pod A',
  'Quiet Study Pod B',
  'Group Collaboration Room 1',
  'Media & Research Lab',
  'Reading Terrace Desk',
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(SPACES[0]);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [bookings, setBookings] = useState([]);

  const handleSubmit = (e) => {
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

    const newBooking = {
      id: Date.now(),
      space,
      date,
      startTime,
      endTime,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setConfirmation(
      `Reserved ${space} on ${date} from ${startTime} to ${endTime}.`,
    );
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
              {SPACES.map((option) => (
                <option key={option} value={option}>
                  {option}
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

          <button type="submit" className="btn-submit">
            Confirm Reservation
          </button>
        </form>
      </div>

      {bookings.length > 0 && (
        <div className="bookings-list-card">
          <h2 className="bookings-heading">Your Submitted Reservations</h2>
          <ul className="bookings-list">
            {bookings.map((booking) => (
              <li key={booking.id} className="booking-item">
                <span className="booking-item-space">{booking.space}</span>
                <span className="booking-item-time">
                  {booking.date} &middot; {booking.startTime} – {booking.endTime}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
