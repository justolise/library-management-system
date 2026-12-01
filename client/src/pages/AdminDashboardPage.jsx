import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminDashboardPage() {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState('borrows');
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [borrowsRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}/borrow-requests`, { headers }),
        fetch(`${API_URL}/bookings`, { headers }),
      ]);

      if (!borrowsRes.ok || !bookingsRes.ok) {
        throw new Error('Librarian privileges required to view admin data.');
      }

      const [borrowsData, bookingsData] = await Promise.all([
        borrowsRes.json(),
        bookingsRes.json(),
      ]);

      setBorrowRequests(Array.isArray(borrowsData) ? borrowsData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const updateBorrowStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        throw new Error('Failed to update borrow request.');
      }

      const updated = await res.json();
      setBorrowRequests((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        throw new Error('Failed to update booking.');
      }

      const updated = await res.json();
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (user?.role !== 'LIBRARIAN') {
    return (
      <div className="error-panel" role="alert">
        <h1 className="status-panel-title">Librarian Access Required</h1>
        <p className="error-panel-text">
          Sign in with a LIBRARIAN account to manage borrow requests and
          bookings.
        </p>
      </div>
    );
  }

  return (
    <section>
      <div className="admin-header">
        <div>
          <h1 className="hero-title">Librarian Admin Dashboard</h1>
          <p className="hero-subtitle">
            Approve borrow requests, track late-return fines, and manage space
            bookings.
          </p>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={
              activeTab === 'borrows' ? 'admin-tab-active' : 'admin-tab'
            }
            onClick={() => setActiveTab('borrows')}
          >
            Borrow Requests ({borrowRequests.length})
          </button>
          <button
            type="button"
            className={
              activeTab === 'bookings' ? 'admin-tab-active' : 'admin-tab'
            }
            onClick={() => setActiveTab('bookings')}
          >
            Space Bookings ({bookings.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="status-panel">
          <p className="status-panel-text">Loading admin records...</p>
        </div>
      ) : activeTab === 'borrows' ? (
        <div className="admin-table-card">
          {borrowRequests.length === 0 ? (
            <p className="admin-empty">No borrow requests yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patron</th>
                  <th>Book</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {borrowRequests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.user?.email}</td>
                    <td>{req.book?.title}</td>
                    <td>{new Date(req.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span className="admin-status-badge">{req.status}</span>
                    </td>
                    <td>${Number(req.fineAmount || 0).toFixed(2)}</td>
                    <td className="admin-actions-cell">
                      <button
                        type="button"
                        className="btn-admin-action"
                        onClick={() => updateBorrowStatus(req.id, 'APPROVED')}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-admin-action"
                        onClick={() => updateBorrowStatus(req.id, 'RETURNED')}
                      >
                        Mark Returned
                      </button>
                      <button
                        type="button"
                        className="btn-admin-action"
                        onClick={() => updateBorrowStatus(req.id, 'OVERDUE')}
                      >
                        Mark Overdue
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="admin-table-card">
          {bookings.length === 0 ? (
            <p className="admin-empty">No space bookings yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patron</th>
                  <th>Space</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.user?.email}</td>
                    <td>{booking.space?.name}</td>
                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                    <td>
                      {booking.startTime} – {booking.endTime}
                    </td>
                    <td>
                      <span className="admin-status-badge">
                        {booking.status}
                      </span>
                    </td>
                    <td className="admin-actions-cell">
                      <button
                        type="button"
                        className="btn-admin-action"
                        onClick={() =>
                          updateBookingStatus(booking.id, 'CANCELLED')
                        }
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
