from pathlib import Path

from app.core.config import DATA_DIR


def _path_for(dataset_id: str) -> Path:
    return DATA_DIR / f"{dataset_id}.csv"


def exists(dataset_id: str) -> bool:
    return _path_for(dataset_id).exists()


def save(dataset_id: str, content: bytes) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    _path_for(dataset_id).write_bytes(content)


def read(dataset_id: str) -> bytes:
    return _path_for(dataset_id).read_bytes()
