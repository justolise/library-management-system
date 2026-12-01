import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const { token } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [myRequests, setMyRequests] = useState([]);

  const fetchMyRequests = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/borrow-requests/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setMyRequests(data);
      }
    } catch {
      // Ignore fetch errors when offline
    }
  }, [token]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const handleBorrowRequest = async () => {
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: items.map((book) => book.id),
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to submit borrow request.');
      }

      setSubmitted(true);
      clearList();
      await fetchMyRequests();
    } catch (err) {
      setError(err.message || 'Unable to submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="reading-list-header">
        <div>
          <h1 className="hero-title">My Reading List</h1>
          <p className="hero-subtitle">
            Review saved books or submit a borrow request.
          </p>
        </div>
        {items.length > 0 && (
          <div className="reading-list-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={clearList}
            >
              Clear List
            </button>
            <button
              type="button"
              className="btn-primary-inline"
              onClick={handleBorrowRequest}
              disabled={submitting}
            >
              {submitting
                ? 'Submitting...'
                : `Submit Borrow Request (${items.length})`}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {submitted && (
        <div className="form-success" role="status">
          Borrow request submitted! Your reading list has been cleared.
        </div>
      )}

      {items.length === 0 ? (
        <div className="status-panel">
          <h2 className="status-panel-title">Your reading list is empty</h2>
          <p className="status-panel-text">
            Browse the catalog and add books you would like to borrow.
          </p>
          <Link to="/" className="btn-primary">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <ul className="reading-list">
          {items.map((book) => (
            <li key={book.id} className="reading-list-item">
              <div>
                <Link to={`/books/${book.id}`} className="reading-list-title">
                  {book.title}
                </Link>
                <p className="reading-list-author">by {book.author}</p>
              </div>
              <button
                type="button"
                className="btn-remove"
                onClick={() => removeBook(book.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {myRequests.length > 0 && (
        <div className="bookings-list-card">
          <h2 className="bookings-heading">My Borrow Requests</h2>
          <ul className="bookings-list">
            {myRequests.map((req) => (
              <li key={req.id} className="booking-item">
                <div>
                  <span className="booking-item-space">
                    {req.book?.title || `Book #${req.bookId}`}
                  </span>
                  <span className="booking-item-time">
                    {' '}
                    &middot; Due {new Date(req.dueDate).toLocaleDateString()}
                    {req.fineAmount > 0
                      ? ` · Fine: $${Number(req.fineAmount).toFixed(2)}`
                      : ''}
                  </span>
                </div>
                <span className="admin-status-badge">{req.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
