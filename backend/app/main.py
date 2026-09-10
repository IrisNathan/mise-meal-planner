from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routers import auth, health, ingredients, meal_plans, recipes, uploads
from app.routers.uploads import UPLOAD_DIR

app = FastAPI(title="Mise")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(recipes.router)
app.include_router(ingredients.router)
app.include_router(uploads.router)
app.include_router(meal_plans.router)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
