import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { items } = useReadingList();
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span aria-hidden="true">📚</span>
          <span>City Library Catalog</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <Link to="/" className="nav-link">
            Catalog
          </Link>
          <Link to="/space-booking" className="nav-link">
            Book a Space
          </Link>
          <Link to="/reading-list" className="nav-link">
            <span>Reading List</span>
            <span className="nav-badge" aria-label="Reading list count">
              {items.length}
            </span>
          </Link>
          {user?.role === 'LIBRARIAN' && (
            <Link to="/admin" className="nav-link">
              Admin
            </Link>
          )}

          {token ? (
            <div className="nav-auth">
              {user?.email && <span className="nav-user">{user.email}</span>}
              <button
                type="button"
                className="nav-btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-btn-primary">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
