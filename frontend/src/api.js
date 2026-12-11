const API_URL = "http://localhost:8000";

export async function uploadDataset(file, target) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("target", target);

  const response = await fetch(`${API_URL}/datasets`, {
    method: "POST",
    body: formData,
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.detail || "Error al subir el dataset");
  }
  return body;
}

export async function listDatasets() {
  const response = await fetch(`${API_URL}/datasets`);
  if (!response.ok) {
    throw new Error("Error al listar los datasets");
  }
  return response.json();
}

export async function getDatasetEda(datasetId, target) {
  const url = new URL(`${API_URL}/datasets/${datasetId}/eda`);
  if (target) {
    url.searchParams.set("target", target);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al calcular el EDA");
  }
  return response.json();
}
