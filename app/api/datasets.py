import hashlib
from datetime import datetime, timezone
from io import BytesIO

import pandas as pd
from fastapi import APIRouter, Form, HTTPException, UploadFile, status
from fastapi.responses import JSONResponse

from app.core import storage
from app.core.config import MAX_FILE_SIZE_BYTES
from app.core.eda import compute_eda

router = APIRouter()


@router.post("/datasets")
async def create_dataset(file: UploadFile, target: str = Form(...)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File must be a .csv")

    content = await file.read()

    if len(content) == 0:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File is empty")

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File exceeds maximum size")

    header_line = content.splitlines()[0].decode()
    raw_headers = header_line.split(",")

    if raw_headers == [""]:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File has no headers")

    if len(raw_headers) != len(set(raw_headers)):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File has duplicate columns")

    try:
        df = pd.read_csv(BytesIO(content))
    except Exception:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "File could not be parsed as CSV")

    if target not in df.columns:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_CONTENT,
            f"La columna objetivo '{target}' no existe en el archivo",
        )

    dataset_id = hashlib.sha256(content).hexdigest()

    if storage.exists(dataset_id):
        return JSONResponse(status_code=status.HTTP_200_OK, content={"id": dataset_id})

    storage.save(dataset_id, content)
    storage.save_metadata(
        dataset_id,
        {
            "filename": file.filename,
            "target": target,
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return JSONResponse(status_code=status.HTTP_201_CREATED, content={"id": dataset_id})


@router.get("/datasets")
def list_datasets():
    datasets = []
    for dataset_id in storage.list_ids():
        metadata = storage.read_metadata(dataset_id)
        content = storage.read(dataset_id)
        df = pd.read_csv(BytesIO(content))
        datasets.append(
            {
                "id": dataset_id,
                "filename": metadata["filename"],
                "target": metadata["target"],
                "uploaded_at": metadata["uploaded_at"],
                "n_rows": len(df),
                "n_columns": len(df.columns),
            }
        )
    return datasets


@router.get("/datasets/{dataset_id}/eda")
def get_dataset_eda(dataset_id: str, target: str | None = None):
    if not storage.exists(dataset_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Dataset not found")

    content = storage.read(dataset_id)
    df = pd.read_csv(BytesIO(content))
    return compute_eda(df, target)
