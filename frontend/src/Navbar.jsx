const DOCS_URL = "http://localhost:8000/docs";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">ML</span>
        <span>ML Lab</span>
      </div>
      <nav className="navbar-nav">
        <a className="navbar-tab active" href="#top">
          Datasets
        </a>
      </nav>
      <a
        className="btn-docs"
        href={DOCS_URL}
        target="_blank"
        rel="noreferrer"
      >
        {"</>"} /docs
      </a>
    </header>
  );
}
