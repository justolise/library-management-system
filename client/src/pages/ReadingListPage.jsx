import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [submitted, setSubmitted] = useState(false);

  const handleBorrowRequest = () => {
    setSubmitted(true);
    clearList();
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
            >
              Submit Borrow Request ({items.length})
            </button>
          </div>
        )}
      </div>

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
    </section>
  );
}
