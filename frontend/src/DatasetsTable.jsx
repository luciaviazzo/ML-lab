function formatDate(isoString) {
  const date = new Date(isoString);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  return isToday ? "Hoy" : date.toLocaleDateString();
}

function shortId(id) {
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

export default function DatasetsTable({ datasets, selectedId, onSelect }) {
  function handleKeyDown(event, d) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(d.id, d.target);
    }
  }

  return (
    <section className="section-light">
      <h2 className="section-heading">🗄 Tus datasets</h2>
      {datasets.length === 0 ? (
        <div className="card empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            🗄
          </span>
          <strong>Todavía no subiste ningún dataset</strong>
          <p className="muted">
            Subí un CSV desde la tarjeta de arriba. Vas a ver acá su nombre,
            filas, columnas, id y fecha de subida.
          </p>
        </div>
      ) : (
        <div className="card">
          <table className="datasets-table">
            <thead>
              <tr>
                <th>Archivo</th>
                <th className="num">Filas</th>
                <th className="num">Columnas</th>
                <th>Id (hash)</th>
                <th>Subido</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map((d) => (
                <tr
                  key={d.id}
                  className={d.id === selectedId ? "selected" : ""}
                  onClick={() => onSelect(d.id, d.target)}
                  onKeyDown={(e) => handleKeyDown(e, d)}
                  tabIndex={0}
                  role="button"
                  aria-pressed={d.id === selectedId}
                  aria-label={`Ver análisis de ${d.filename}`}
                >
                  <td>{d.filename}</td>
                  <td className="num">{d.n_rows.toLocaleString()}</td>
                  <td className="num">{d.n_columns}</td>
                  <td>
                    <code>{shortId(d.id)}</code>
                  </td>
                  <td>{formatDate(d.uploaded_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
