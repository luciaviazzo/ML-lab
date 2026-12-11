import { useEffect, useRef, useState } from "react";
import Navbar from "./Navbar";
import Hero from "./Hero";
import DatasetBanner from "./DatasetBanner";
import DatasetsTable from "./DatasetsTable";
import EdaPanel from "./EdaPanel";
import { listDatasets, getDatasetEda } from "./api";
import "./app.css";

export default function App() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [eda, setEda] = useState(null);
  const [edaLoading, setEdaLoading] = useState(false);
  const [edaError, setEdaError] = useState(null);

  const uploadCardRef = useRef(null);
  const edaRef = useRef(null);

  async function refreshDatasets() {
    const data = await listDatasets();
    setDatasets(data);
  }

  useEffect(() => {
    refreshDatasets();
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setEdaLoading(true);
    setEdaError(null);
    getDatasetEda(selectedId, selectedTarget)
      .then(setEda)
      .catch((err) => setEdaError(err.message))
      .finally(() => setEdaLoading(false));
  }, [selectedId, selectedTarget]);

  function handleUploaded(id, target) {
    refreshDatasets();
    setSelectedId(id);
    setSelectedTarget(target);
  }

  function handleSelect(id, target) {
    setSelectedId(id);
    setSelectedTarget(target);
  }

  const selectedDataset = datasets.find((d) => d.id === selectedId) ?? null;

  return (
    <div id="top">
      <Navbar />

      <Hero onUploaded={handleUploaded} uploadCardRef={uploadCardRef} />

      <main className="page-light">
        <DatasetBanner dataset={selectedDataset} />

        <DatasetsTable
          datasets={datasets}
          selectedId={selectedId}
          onSelect={handleSelect}
        />

        <EdaPanel
          hasSelection={Boolean(selectedId)}
          panelRef={edaRef}
          target={selectedTarget}
          eda={eda}
          loading={edaLoading}
          error={edaError}
        />
      </main>

      <footer className="footer-note">
        {datasets.length === 0
          ? "Estado inicial: todavía no hay datasets subidos."
          : "Los valores que ves se calculan en vivo a partir del archivo que subiste."}
      </footer>
    </div>
  );
}
