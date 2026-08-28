from fastapi import FastAPI

from app.routers import health, recipes, ingredients

app = FastAPI(title="Mise")

app.include_router(health.router)
app.include_router(recipes.router)
app.include_router(ingredients.router)
