import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { items, addBook, removeBook } = useReadingList();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'Book not found.'
              : `Failed to load book (HTTP ${res.status})`,
          );
        }
        return res.json();
      })
      .then((data) => {
        setBook(data);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load book details.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div aria-busy="true">
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <div className="detail-card">
          <div className="skeleton-detail-cover" />
          <div className="skeleton-detail-info">
            <div className="skeleton-detail-badge" />
            <div className="skeleton-detail-title" />
            <div className="skeleton-detail-subtitle" />
            <div className="skeleton-detail-line" />
            <div className="skeleton-detail-line-short" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div>
        <Link to="/" className="back-link">
          &larr; Back to Catalog
        </Link>
        <div className="error-panel" role="alert">
          <h3 className="status-panel-title">Unable to display book</h3>
          <p className="error-panel-text">
            {error || 'Book could not be found.'}
          </p>
          <Link to="/" className="btn-primary">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const available = book.availableCopies ?? 0;
  const total = book.totalCopies ?? 0;
  const inList = items.some((item) => item.id === book.id);

  return (
    <article>
      <Link to="/" className="back-link">
        &larr; Back to Catalog
      </Link>

      <div className="detail-card">
        <div className="detail-cover">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              className="detail-cover-img"
            />
          ) : (
            <div className="detail-cover-fallback">
              <span className="detail-cover-title">{book.title}</span>
              <span className="detail-cover-author">{book.author}</span>
            </div>
          )}
        </div>

        <div className="detail-info">
          {book.genre?.name && (
            <span className="detail-genre-badge">{book.genre.name}</span>
          )}
          <h1 className="detail-title">{book.title}</h1>
          <p className="detail-author">by {book.author}</p>

          <p className="detail-description">
            {book.description || 'No description available for this title.'}
          </p>

          <dl className="detail-meta">
            <div>
              <dt className="detail-meta-label">ISBN</dt>
              <dd className="detail-meta-value">{book.isbn}</dd>
            </div>
            <div>
              <dt className="detail-meta-label">Availability</dt>
              <dd
                className={`mt-1 text-sm ${
                  available > 0
                    ? 'availability-available'
                    : 'availability-unavailable'
                }`}
              >
                {available} of {total} copies available
              </dd>
            </div>
            {book.genre?.name && (
              <div>
                <dt className="detail-meta-label">Genre</dt>
                <dd className="detail-meta-value">{book.genre.name}</dd>
              </div>
            )}
          </dl>

          <div className="detail-actions">
            <button
              type="button"
              className={inList ? 'btn-secondary' : 'btn-primary-inline'}
              onClick={() => (inList ? removeBook(book.id) : addBook(book))}
            >
              {inList ? 'Remove from Reading List' : '+ Add to Reading List'}
            </button>
          </div>
        </div>
      </div>

      {Array.isArray(book.reviews) && book.reviews.length > 0 && (
        <section className="reviews-section">
          <h2 className="reviews-heading">Reader Reviews</h2>
          <div className="reviews-list">
            {book.reviews.map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <span className="review-rating">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(Math.max(0, 5 - review.rating))}
                  </span>
                  <span className="review-user">
                    {review.user?.email ?? 'Patron'}
                  </span>
                </div>
                {review.comment && (
                  <p className="review-comment">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
