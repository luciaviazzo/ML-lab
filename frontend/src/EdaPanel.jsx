function sum(obj) {
  return Object.values(obj).reduce((acc, v) => acc + v, 0);
}

function StatTile({ label, value }) {
  return (
    <div className="card stat-tile">
      <div className="muted">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

function TargetBalance({ target, summary }) {
  if (!summary) {
    return (
      <div className="card">
        <p className="muted">
          La columna objetivo "{target}" no existe en este dataset.
        </p>
      </div>
    );
  }

  if (summary.type === "classification") {
    const total = sum(summary.counts);
    const entries = Object.entries(summary.counts);
    return (
      <div className="card target-balance">
        <h3>Balance de {target}</h3>
        <div className="balance-bar">
          {entries.map(([label, count], i) => (
            <div
              key={label}
              className={`balance-segment segment-${i % 2}`}
              style={{ width: `${(count / total) * 100}%` }}
            />
          ))}
        </div>
        <div className="balance-legend">
          {entries.map(([label, count]) => (
            <span key={label}>
              {label} · {((count / total) * 100).toFixed(0)}%
            </span>
          ))}
        </div>
      </div>
    );
  }

  const { stats, histogram } = summary;
  const maxCount = Math.max(...histogram.counts);
  return (
    <div className="card target-balance">
      <h3>Distribución de {target}</h3>
      <div className="histogram">
        {histogram.counts.map((count, i) => (
          <div
            key={i}
            className="histogram-bar"
            style={{ height: `${(count / maxCount) * 100}%` }}
            title={`${histogram.bin_edges[i].toFixed(1)} – ${histogram.bin_edges[i + 1].toFixed(1)}: ${count}`}
          />
        ))}
      </div>
      <div className="balance-legend">
        <span>media: {stats.mean.toFixed(2)}</span>
        <span>mediana: {stats.median.toFixed(2)}</span>
        <span>min: {stats.min.toFixed(2)}</span>
        <span>máx: {stats.max.toFixed(2)}</span>
      </div>
    </div>
  );
}

const DTYPE_COLORS = {
  int64: "var(--light-text)",
  float64: "var(--warning)",
  object: "var(--accent-strong)",
};

export default function EdaPanel({ hasSelection, target, eda, loading, error, panelRef }) {
  if (!hasSelection) {
    return (
      <section className="section-light" ref={panelRef}>
        <h2 className="section-heading">📊 Análisis exploratorio</h2>
        <div className="card empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            📊
          </span>
          <p className="muted">
            El análisis aparece cuando subís un dataset: filas, columnas,
            nulos, duplicados, balance de la columna objetivo, estadísticas
            y tipos de datos.
          </p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="section-light" ref={panelRef}>
        <h2 className="section-heading">📊 Análisis exploratorio</h2>
        <div className="card loading-state">
          Calculando el análisis exploratorio…
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section-light" ref={panelRef}>
        <h2 className="section-heading">📊 Análisis exploratorio</h2>
        <div className="error-banner">{error}</div>
      </section>
    );
  }

  if (!eda) return null;

  const numericColumns = Object.entries(eda.describe).filter(
    ([, stats]) => stats.mean !== "" && stats.mean !== undefined
  );

  const dtypeGroups = {};
  for (const [col, dtype] of Object.entries(eda.dtypes)) {
    dtypeGroups[dtype] ??= [];
    dtypeGroups[dtype].push(col);
  }

  return (
    <section className="section-light" ref={panelRef}>
      <div className="eda-header">
        <h2 className="section-heading">📊 Análisis exploratorio</h2>
        <div className="muted">
          Columna objetivo (se envía en cada consulta): <code>{target}</code>
        </div>
      </div>

      <div className="stat-grid">
        <StatTile label="Filas" value={eda.n_rows.toLocaleString()} />
        <StatTile label="Columnas" value={eda.n_columns} />
        <StatTile label="Valores nulos" value={sum(eda.nulls).toLocaleString()} />
        <StatTile
          label="Filas duplicadas"
          value={eda.n_duplicate_rows.toLocaleString()}
        />
      </div>

      <TargetBalance target={target} summary={eda.target_summary} />

      <div className="eda-tables">
        <div className="card">
          <h3>Variables numéricas</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Variable</th>
                <th className="num">Nulos</th>
                <th className="num">Media</th>
                <th className="num">Mín.</th>
                <th className="num">Máx.</th>
              </tr>
            </thead>
            <tbody>
              {numericColumns.map(([col, stats]) => (
                <tr key={col}>
                  <td>{col}</td>
                  <td className="num">{eda.nulls[col]}</td>
                  <td className="num">{Number(stats.mean).toFixed(1)}</td>
                  <td className="num">{Number(stats.min).toFixed(1)}</td>
                  <td className="num">{Number(stats.max).toFixed(1)}</td>
                </tr>
              ))}
              {numericColumns.length === 0 && (
                <tr>
                  <td colSpan={5} className="muted">
                    Este dataset no tiene variables numéricas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Tipos de datos</h3>
          <ul className="dtype-list">
            {Object.entries(dtypeGroups).map(([dtype, cols]) => (
              <li key={dtype}>
                <div>
                  <code>{dtype}</code>
                  <div className="muted">{cols.slice(0, 3).join(", ")}</div>
                </div>
                <span
                  className="dtype-count"
                  style={{ color: DTYPE_COLORS[dtype] ?? "var(--light-text)" }}
                >
                  {cols.length}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
