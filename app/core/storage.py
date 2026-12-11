import json
from pathlib import Path

from app.core.config import DATA_DIR


def _csv_path(dataset_id: str) -> Path:
    return DATA_DIR / f"{dataset_id}.csv"


def _metadata_path(dataset_id: str) -> Path:
    return DATA_DIR / f"{dataset_id}.json"


def exists(dataset_id: str) -> bool:
    return _csv_path(dataset_id).exists()


def save(dataset_id: str, content: bytes) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    _csv_path(dataset_id).write_bytes(content)


def read(dataset_id: str) -> bytes:
    return _csv_path(dataset_id).read_bytes()


def save_metadata(dataset_id: str, metadata: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    _metadata_path(dataset_id).write_text(json.dumps(metadata))


def read_metadata(dataset_id: str) -> dict:
    return json.loads(_metadata_path(dataset_id).read_text())


def list_ids() -> list[str]:
    if not DATA_DIR.exists():
        return []
    return [path.stem for path in DATA_DIR.glob("*.csv")]
