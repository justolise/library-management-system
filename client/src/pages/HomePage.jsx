import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setGenres(data);
      })
      .catch(() => {
        // Genre filter falls back to "All Genres" if genres endpoint is unreachable
      });

    return () => controller.abort();
  }, []);

  return (
    <section>
      <div className="hero-banner">
        <h1 className="hero-title">Explore the Library Catalog</h1>
        <p className="hero-subtitle">
          Browse our collection by genre, search by title or author, and check
          copy availability.
        </p>
      </div>

      <div className="controls-bar">
        <SearchBar onSearch={setSearch} />

        <div className="filter-group">
          <label htmlFor="genre-filter" className="sr-only">
            Filter by genre
          </label>
          <select
            id="genre-filter"
            className="filter-select"
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            aria-label="Filter by genre"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>

          <label htmlFor="sort-select" className="sr-only">
            Sort books
          </label>
          <select
            id="sort-select"
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort books"
          >
            <option value="">Sort: Default</option>
            <option value="title">Sort: Title (A–Z)</option>
            <option value="author">Sort: Author (A–Z)</option>
          </select>
        </div>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </section>
  );
}
