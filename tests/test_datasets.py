import shutil

import pytest
from fastapi.testclient import TestClient

from app.core.config import DATA_DIR
from app.main import app

client = TestClient(app)

CSV_CONTENT = b"a,b,target\n1,2,0\n3,4,1\n"


@pytest.fixture(autouse=True)
def clean_data_dir():
    yield
    shutil.rmtree(DATA_DIR, ignore_errors=True)


def upload(content: bytes = CSV_CONTENT, target: str = "target", filename: str = "data.csv"):
    return client.post(
        "/datasets",
        files={"file": (filename, content, "text/csv")},
        data={"target": target},
    )


def test_create_dataset_new():
    response = upload()
    assert response.status_code == 201
    assert "id" in response.json()


def test_create_dataset_duplicate_returns_existing_id():
    first = upload()
    second = upload()
    assert first.status_code == 201
    assert second.status_code == 200
    assert first.json()["id"] == second.json()["id"]


def test_rejects_non_csv_extension():
    response = upload(filename="data.txt")
    assert response.status_code == 422


def test_rejects_empty_file():
    response = upload(content=b"")
    assert response.status_code == 422


def test_rejects_missing_target_column():
    response = upload(target="does_not_exist")
    assert response.status_code == 422


def test_rejects_duplicate_columns():
    response = upload(content=b"a,a,target\n1,2,0\n")
    assert response.status_code == 422
