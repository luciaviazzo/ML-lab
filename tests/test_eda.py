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


def upload(content: bytes, target: str):
    return client.post(
        "/datasets",
        files={"file": ("data.csv", content, "text/csv")},
        data={"target": target},
    )


def test_eda_classification_target():
    content = b"a,b,target\n1,2,0\n3,4,1\n5,6,0\n"
    dataset_id = upload(content, "target").json()["id"]

    response = client.get(f"/datasets/{dataset_id}/eda", params={"target": "target"})
    assert response.status_code == 200

    body = response.json()
    assert body["n_rows"] == 3
    assert body["n_columns"] == 3
    assert body["target_summary"]["type"] == "classification"
    assert body["target_summary"]["counts"] == {"0": 2, "1": 1}


def test_eda_regression_target():
    rows = "\n".join(f"{i},{100.0 + i * 3.37}" for i in range(30))
    content = ("a,target\n" + rows + "\n").encode()
    dataset_id = upload(content, "target").json()["id"]

    response = client.get(f"/datasets/{dataset_id}/eda", params={"target": "target"})
    assert response.status_code == 200

    body = response.json()
    assert body["target_summary"]["type"] == "regression"
    assert "mean" in body["target_summary"]["stats"]
    assert "histogram" in body["target_summary"]


def test_eda_missing_target_in_query_returns_eda_without_target_summary():
    content = b"a,b,target\n1,2,0\n3,4,1\n"
    dataset_id = upload(content, "target").json()["id"]

    response = client.get(f"/datasets/{dataset_id}/eda", params={"target": "nope"})
    assert response.status_code == 200
    assert response.json()["target_summary"] is None


def test_eda_dataset_not_found():
    response = client.get("/datasets/does-not-exist/eda")
    assert response.status_code == 404
