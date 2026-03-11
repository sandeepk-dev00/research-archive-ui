import React, { useState, useCallback } from "react";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

const DOC_TYPES = ["", "article", "thesis", "report", "dataset"];

// ── API helpers ───────────────────────────────────────────────────────────────
async function searchDocuments({ q, doc_type, year, page = 1, size = 10 }) {
  const params = new URLSearchParams();
  if (q)        params.set("q", q);
  if (doc_type) params.set("doc_type", doc_type);
  if (year)     params.set("year", year);
  params.set("page", page);
  params.set("size", size);

  const endpoint = q
    ? `${API_BASE}/documents/search?${params}`
    : `${API_BASE}/documents?${params}`;

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ── Components ────────────────────────────────────────────────────────────────
function SearchBar({ onSearch }) {
  const [query,   setQuery]   = useState("");
  const [docType, setDocType] = useState("");
  const [year,    setYear]    = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ q: query.trim(), doc_type: docType, year: year || undefined });
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search research documents…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="search-input"
        aria-label="Search query"
      />
      <select
        value={docType}
        onChange={(e) => setDocType(e.target.value)}
        className="filter-select"
        aria-label="Document type"
      >
        {DOC_TYPES.map((t) => (
          <option key={t} value={t}>{t || "All types"}</option>
        ))}
      </select>
      <input
        type="number"
        placeholder="Year"
        value={year}
        onChange={(e) => setYear(e.target.value)}
        className="year-input"
        min="1900"
        max="2099"
        aria-label="Publication year"
      />
      <button type="submit" className="search-btn">Search</button>
    </form>
  );
}

function DocumentCard({ doc }) {
  const highlight = doc.highlight || {};

  const renderField = (field, fallback) => {
    if (highlight[field]?.length) {
      return (
        <span dangerouslySetInnerHTML={{ __html: highlight[field][0] }} />
      );
    }
    return <span>{fallback || "—"}</span>;
  };

  return (
    <article className="doc-card">
      <header className="doc-card__header">
        <span className={`doc-type-badge doc-type-badge--${doc.doc_type}`}>
          {doc.doc_type}
        </span>
        {doc.year && <span className="doc-year">{doc.year}</span>}
      </header>
      <h3 className="doc-card__title">{renderField("title", doc.title)}</h3>
      {doc.authors?.length > 0 && (
        <p className="doc-card__authors">
          {doc.authors.join(", ")}
        </p>
      )}
      {doc.abstract && (
        <p className="doc-card__abstract">{renderField("abstract", doc.abstract)}</p>
      )}
      {doc.doi && (
        <a
          href={`https://doi.org/${doc.doi}`}
          target="_blank"
          rel="noopener noreferrer"
          className="doc-card__doi"
        >
          DOI: {doc.doi}
        </a>
      )}
    </article>
  );
}

function Pagination({ page, total, size, onPageChange }) {
  const totalPages = Math.ceil(total / size);
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Search results pages">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="pagination__btn"
      >
        ← Previous
      </button>
      <span className="pagination__info">
        Page {page} of {totalPages} ({total} results)
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="pagination__btn"
      >
        Next →
      </button>
    </nav>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [results, setResults]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState(null);
  const [page,    setPage]      = useState(1);
  const [lastParams, setLast]   = useState(null);

  const runSearch = useCallback(async (params, targetPage = 1) => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchDocuments({ ...params, page: targetPage, size: 10 });
      setResults(data);
      setPage(targetPage);
      setLast(params);
    } catch (err) {
      setError(err.message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = (params) => runSearch(params, 1);
  const handlePage   = (p)      => runSearch(lastParams, p);

  const docs = results?.results || results?.documents || [];
  const total = results?.total || 0;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <h1 className="app-title">
            <span className="app-title__cds">CDS</span> Document Archive
          </h1>
          <p className="app-subtitle">
            Search and discover research outputs — inspired by CERN Document Server
          </p>
        </div>
      </header>

      <main className="app-main">
        <SearchBar onSearch={handleSearch} />

        {loading && (
          <div className="status-message" role="status">Searching…</div>
        )}

        {error && (
          <div className="status-message status-message--error" role="alert">
            Error: {error}
          </div>
        )}

        {results && !loading && (
          <>
            <p className="results-summary">
              {total === 0
                ? "No documents found."
                : `Found ${total} document${total !== 1 ? "s" : ""}`}
            </p>

            <div className="results-grid">
              {docs.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>

            <Pagination
              page={page}
              total={total}
              size={10}
              onPageChange={handlePage}
            />
          </>
        )}

        {!results && !loading && (
          <div className="empty-state">
            <p>Enter a search term above to find research documents.</p>
          </div>
        )}
      </main>
    </div>
  );
}
