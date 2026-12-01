import { useCallback, useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SkeletonGrid() {
  return (
    <div className="book-grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-cover" />
          <div className="skeleton-body">
            <div className="skeleton-badge" />
            <div className="skeleton-title" />
            <div className="skeleton-subtitle" />
            <div className="skeleton-footer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId, search, sortBy = '' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchBooks = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) params.set('genreId', String(genreId));
        if (search) params.set('search', search);
        params.set('limit', '50');

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;
        const response = await fetch(url, { signal });

        if (!response.ok) {
          throw new Error(`Failed to fetch books (HTTP ${response.status})`);
        }

        const payload = await response.json();
        const list = Array.isArray(payload) ? payload : (payload.data ?? []);
        setBooks(list);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load books. Please try again.');
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [genreId, search],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal);
    return () => controller.abort();
  }, [fetchBooks, reloadTick]);

  const sortedBooks = useMemo(() => {
    if (!sortBy) return books;
    const copy = [...books];
    if (sortBy === 'title') {
      copy.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'author') {
      copy.sort((a, b) => a.author.localeCompare(b.author));
    }
    return copy;
  }, [books, sortBy]);

  if (loading) {
    return <SkeletonGrid />;
  }

  if (error) {
    return (
      <div className="error-panel" role="alert">
        <h3 className="status-panel-title">Could not load catalog</h3>
        <p className="error-panel-text">{error}</p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setReloadTick((n) => n + 1)}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="status-panel">
        <h3 className="status-panel-title">No books found</h3>
        <p className="status-panel-text">
          Try adjusting your search query or selecting a different genre filter.
        </p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
