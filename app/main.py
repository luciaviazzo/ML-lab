from fastapi import FastAPI

from app.api import datasets, health

app = FastAPI()
app.include_router(health.router)
app.include_router(datasets.router)
