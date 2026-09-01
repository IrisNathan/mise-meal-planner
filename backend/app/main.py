from fastapi import FastAPI

from app.routers import auth, health, ingredients, recipes

app = FastAPI(title="Mise")

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(recipes.router)
app.include_router(ingredients.router)
