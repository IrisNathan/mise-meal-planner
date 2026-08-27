from fastapi import FastAPI

from app.routers import health

app = FastAPI(title="Mise")

app.include_router(health.router)
