function shortId(id) {
  return `${id.slice(0, 6)}…${id.slice(-4)}`;
}

export default function DatasetBanner({ dataset }) {
  if (!dataset) return null;

  return (
    <div className="dataset-banner">
      <div>
        <div className="panel-eyebrow">DATASET CARGADO</div>
        <div className="dataset-banner-id">{shortId(dataset.id)}</div>
        <p className="muted">
          El id es el hash SHA-256 del archivo · {dataset.n_rows.toLocaleString()} filas
          · {dataset.n_columns} columnas
        </p>
      </div>
      <div className="note">
        <span aria-hidden="true">ⓘ</span> Si el archivo ya fue subido, se usa el
        dataset existente: no se crea uno nuevo.
      </div>
    </div>
  );
}
