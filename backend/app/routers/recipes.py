from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import RecipeRead, RecipeCreate, RecipeUpdate
from app.models import Recipe

router = APIRouter(
    prefix="/recipes"
)

@router.get("", response_model=list[RecipeRead])
def list_recipes(db: Session = Depends(get_db)):
    return db.execute(select(Recipe)).scalars().all()

@router.get("/{id}", response_model=RecipeRead)
def get_recipe_by_id(id: int, db: Session = Depends(get_db)):
    recipe = db.get(Recipe, id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    
    return recipe

@router.post("", response_model=RecipeRead, status_code=status.HTTP_201_CREATED)
def create_recipe(recipe_in: RecipeCreate, db: Session = Depends(get_db)):
    # TODO Phase 3: replace hardcoded owner_id with current_user.id from auth
    db_recipe = Recipe(**recipe_in.model_dump(), owner_id=1)
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)

    return db_recipe

@router.delete("/{id}")
def delete_recipe_by_id(id: int, db: Session = Depends(get_db)):
    recipe = db.get(Recipe, id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    db.delete(recipe)
    db.commit()
    return {"ok": True}

@router.put("/{id}", response_model=RecipeRead)
def update_recipe(id: int, recipe_in: RecipeUpdate, db: Session = Depends(get_db)):
    recipe = db.get(Recipe, id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    for key, value in recipe_in.model_dump(exclude_unset=True).items():
        setattr(recipe, key, value)
    db.commit()
    db.refresh(recipe)
    return recipe