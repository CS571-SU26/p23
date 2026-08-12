import { useState } from 'react';

export default function Navbar({ onExport, onImport, onNavigate }) {
  const [query, setQuery] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (!query.trim()) {
      return;
    }

    const url = `https://2e.aonprd.com/Search.aspx?q=${encodeURIComponent(
      query.trim()
    )}`;
    window.open(url, '_blank');
  }

  return (
    <nav className="navbar navbar-dark bg-dark position-relative">
      <div className="container-fluid d-flex justify-content-start align-items-center">
        <button
          className="navbar-toggler me-2"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
          aria-controls="navbarMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <span className="navbar-brand mb-0 h1 me-3">🎲 Dice Roller</span>

        <div className="collapse navbar-collapse justify-content-start" id="navbarMenu">
          <div className="navbar-nav w-100 text-start">
            <button type="button" className="nav-link btn btn-link text-start" onClick={() => onNavigate?.('home')}>
              Home
            </button>
            <button type="button" className="nav-link btn btn-link text-start" onClick={onExport}>
              Export Saved Rolls
            </button>
            <button type="button" className="nav-link btn btn-link text-start" onClick={onImport}>
              Import Saved Rolls
            </button>
            <button type="button" className="nav-link btn btn-link text-start" onClick={() => onNavigate?.('help')}>
              Help
            </button>
          </div>
        </div>

        <form
          className="d-flex align-items-center ms-auto"
          style={{ width: '40%', minWidth: '220px' }}
          onSubmit={handleSubmit}
        >
          <input
            className="form-control form-control-sm rounded-start"
            type="search"
            placeholder="Search 2E AonPRD"
            aria-label="Search 2E AonPRD"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="submit"
            className="btn btn-outline-light btn-sm rounded-end"
            aria-label="Search"
          >
            🔍
          </button>
        </form>
      </div>
    </nav>
  );
}