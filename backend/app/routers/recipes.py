from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Recipe, RecipeIngredient, User
from app.schemas import RecipeCreate, RecipeRead, RecipeUpdate
from app.security import get_current_user

router = APIRouter(
    prefix="/recipes"
)

@router.get("", response_model=list[RecipeRead])
def list_recipes(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.execute(select(Recipe).where(Recipe.owner_id == current_user.id)).scalars().all()

@router.get("/{id}", response_model=RecipeRead)
def get_recipe_by_id(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    recipe = db.get(Recipe, id)
    if not recipe or recipe.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    return recipe

@router.post("", response_model=RecipeRead, status_code=status.HTTP_201_CREATED)
def create_recipe(
    recipe_in: RecipeCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    recipe_data = recipe_in.model_dump(exclude={"ingredients"})
    db_recipe = Recipe(**recipe_data, owner_id=current_user.id)
    db.add(db_recipe)
    db.flush()

    for ingredient_in in recipe_in.ingredients:
        db.add(RecipeIngredient(recipe_id=db_recipe.id, **ingredient_in.model_dump()))

    db.commit()
    db.refresh(db_recipe)

    return db_recipe

@router.delete("/{id}")
def delete_recipe_by_id(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    recipe = db.get(Recipe, id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    if recipe.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    db.delete(recipe)
    db.commit()
    return {"ok": True}

@router.put("/{id}", response_model=RecipeRead)
def update_recipe(
    id: int, recipe_in: RecipeUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    recipe = db.get(Recipe, id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")
    if recipe.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found")

    update_data = recipe_in.model_dump(exclude_unset=True, exclude={"ingredients"})
    for key, value in update_data.items():
        setattr(recipe, key, value)

    if recipe_in.ingredients is not None:
        db.query(RecipeIngredient).filter(RecipeIngredient.recipe_id == recipe.id).delete()
        for ingredient_in in recipe_in.ingredients:
            db.add(RecipeIngredient(recipe_id=recipe.id, **ingredient_in.model_dump()))

    db.commit()
    db.refresh(recipe)
    return recipe