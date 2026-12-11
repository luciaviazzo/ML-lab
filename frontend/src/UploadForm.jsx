import { useRef, useState } from "react";
import { uploadDataset } from "./api";

const CHECKLIST = [
  { id: "ext_size", label: "Extensión y tamaño" },
  { id: "headers", label: "Encabezados presentes" },
  { id: "empty", label: "Archivo no vacío" },
  { id: "target", label: "Columna objetivo existe" },
  { id: "duplicate", label: "Sin columnas duplicadas" },
];

const EVAL_ORDER = ["ext_size", "empty", "headers", "duplicate", "target"];

function matchFailedCheckId(message) {
  if (/must be a \.csv|debe ser \.csv/i.test(message)) return "ext_size";
  if (/exceeds maximum size/i.test(message)) return "ext_size";
  if (/file is empty/i.test(message)) return "empty";
  if (/no headers/i.test(message)) return "headers";
  if (/duplicate columns/i.test(message)) return "duplicate";
  if (/columna objetivo/i.test(message)) return "target";
  return null;
}

function computeChecklistStatus(failedId) {
  if (!failedId) {
    return Object.fromEntries(EVAL_ORDER.map((id) => [id, "pending"]));
  }
  const failIndex = EVAL_ORDER.indexOf(failedId);
  return Object.fromEntries(
    EVAL_ORDER.map((id, idx) => [
      id,
      idx < failIndex ? "pass" : idx === failIndex ? "fail" : "pending",
    ])
  );
}

export default function UploadForm({ onUploaded, cardRef }) {
  const [file, setFile] = useState(null);
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [checklistStatus, setChecklistStatus] = useState(
    computeChecklistStatus(null)
  );
  const fileInputRef = useRef(null);

  function pickFile(selected) {
    if (!selected) return;
    setChecklistStatus(computeChecklistStatus(null));
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setError("El archivo debe ser .csv");
      setChecklistStatus(computeChecklistStatus("ext_size"));
      return;
    }
    setError(null);
    setFile(selected);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files[0]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file || !target) return;

    setLoading(true);
    setError(null);
    try {
      const result = await uploadDataset(file, target);
      setChecklistStatus(
        Object.fromEntries(EVAL_ORDER.map((id) => [id, "pass"]))
      );
      onUploaded(result.id, target);
      setFile(null);
      setTarget("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err.message);
      setChecklistStatus(computeChecklistStatus(matchFailedCheckId(err.message)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-card" ref={cardRef}>
      <form onSubmit={handleSubmit}>
        <div
          className={`dropzone${dragging ? " dragging" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="visually-hidden"
            onChange={(e) => pickFile(e.target.files[0])}
          />
          <span className="dropzone-icon" aria-hidden="true">
            ⬆
          </span>
          {file ? (
            <strong>{file.name}</strong>
          ) : (
            <>
              <strong>Arrastrá un CSV acá</strong>
              <span className="muted">
                o elegí un archivo · solo .csv, hasta el tamaño máximo
                configurado
              </span>
            </>
          )}
          <button
            type="button"
            className="btn-outline-light"
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            {file ? "Elegir otro archivo" : "Elegir archivo"}
          </button>
        </div>

        <div className="field">
          <label htmlFor="target">Columna objetivo</label>
          <input
            id="target"
            type="text"
            placeholder="Ej.: is_canceled"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn-block"
          disabled={loading || !file || !target}
        >
          {loading ? "Subiendo…" : "Subir y analizar"}
        </button>

        <ul className="checklist">
          {CHECKLIST.map((item) => {
            const checkStatus = checklistStatus[item.id];
            const icon =
              checkStatus === "pass" ? "✓" : checkStatus === "fail" ? "✕" : "○";
            return (
              <li key={item.id}>
                <span className={`check-icon ${checkStatus}`}>{icon}</span>{" "}
                {item.label}
              </li>
            );
          })}
        </ul>

        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}
