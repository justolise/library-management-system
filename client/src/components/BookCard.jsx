import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const available = book.availableCopies ?? 0;
  const total = book.totalCopies ?? 0;
  const isAvailable = available > 0;

  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`} className="book-card-link">
        <div className="book-cover">
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              className="book-cover-img"
            />
          ) : (
            <div className="book-cover-fallback" aria-hidden="true">
              <span className="book-cover-title">{book.title}</span>
              <span className="book-cover-author">{book.author}</span>
            </div>
          )}
        </div>

        <div className="book-card-body">
          {book.genre?.name && (
            <span className="genre-badge">{book.genre.name}</span>
          )}
          <h2 className="book-title">{book.title}</h2>
          <p className="book-author">by {book.author}</p>

          <div className="book-card-footer">
            <span
              className={
                isAvailable ? 'availability-available' : 'availability-unavailable'
              }
            >
              {isAvailable
                ? `${available} of ${total} available`
                : 'Checked out'}
            </span>
            <span className="view-details">View details &rarr;</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
