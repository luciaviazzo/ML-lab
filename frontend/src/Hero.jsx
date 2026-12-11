import UploadForm from "./UploadForm";

export default function Hero({ onUploaded, uploadCardRef }) {
  return (
    <section className="hero">
      <div className="hero-text">
        <div className="panel-eyebrow">CLASE 2 · DATASETS</div>
        <h1>
          Subí un dataset
          <br />
          <span className="hero-highlight">y entendé tus datos</span>
        </h1>
        <p className="hero-description">
          Cargá un CSV, indicá la columna objetivo y revisá el análisis
          exploratorio antes de entrenar cualquier modelo. Cada archivo se
          identifica por el hash de su contenido.
        </p>
      </div>

      <UploadForm onUploaded={onUploaded} cardRef={uploadCardRef} />
    </section>
  );
}
