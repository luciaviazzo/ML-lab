import shutil

import pytest
from fastapi.testclient import TestClient

from app.core.config import DATA_DIR
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def clean_data_dir():
    yield
    shutil.rmtree(DATA_DIR, ignore_errors=True)


def upload(content: bytes, target: str, filename: str = "data.csv"):
    return client.post(
        "/datasets",
        files={"file": (filename, content, "text/csv")},
        data={"target": target},
    )


def test_list_empty():
    response = client.get("/datasets")
    assert response.status_code == 200
    assert response.json() == []


def test_list_after_upload():
    upload(b"a,target\n1,0\n2,1\n", "target", filename="hotel_bookings.csv")

    response = client.get("/datasets")
    assert response.status_code == 200

    datasets = response.json()
    assert len(datasets) == 1
    assert datasets[0]["filename"] == "hotel_bookings.csv"
    assert datasets[0]["target"] == "target"
    assert datasets[0]["n_rows"] == 2
    assert datasets[0]["n_columns"] == 2
    assert "uploaded_at" in datasets[0]


def test_list_does_not_duplicate_entry_on_reupload():
    upload(b"a,target\n1,0\n2,1\n", "target")
    upload(b"a,target\n1,0\n2,1\n", "target")

    response = client.get("/datasets")
    assert len(response.json()) == 1
