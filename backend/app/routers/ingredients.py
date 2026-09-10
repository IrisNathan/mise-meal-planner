from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Ingredient
from app.schemas import IngredientCreate, IngredientRead, IngredientUpdate

router = APIRouter(
    prefix="/ingredients"
)

@router.get("", response_model=list[IngredientRead])
def list_ingredients(db: Session = Depends(get_db)):
    return db.execute(select(Ingredient)).scalars().all()

@router.get("/{id}", response_model=IngredientRead)
def get_ingredient_by_id(id: int, db: Session = Depends(get_db)):
    ingredient = db.get(Ingredient, id)
    if not ingredient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ingredient not found")

    return ingredient

@router.post("", response_model=IngredientRead, status_code=status.HTTP_201_CREATED)
def create_ingredient(ingredient_in: IngredientCreate, db: Session = Depends(get_db)):
    db_ingredient = Ingredient(**ingredient_in.model_dump())
    db.add(db_ingredient)
    db.commit()
    db.refresh(db_ingredient)

    return db_ingredient

@router.delete("/{id}")
def delete_ingredient_by_id(id: int, db: Session = Depends(get_db)):
    ingredient = db.get(Ingredient, id)
    if not ingredient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ingredient not found")

    db.delete(ingredient)
    db.commit()
    return {"ok": True}

@router.put("/{id}", response_model=IngredientRead)
def update_ingredient(id: int, ingredient_in: IngredientUpdate, db: Session = Depends(get_db)):
    ingredient = db.get(Ingredient, id)
    if not ingredient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ingredient not found")

    for key, value in ingredient_in.model_dump(exclude_unset=True).items():
        setattr(ingredient, key, value)
    db.commit()
    db.refresh(ingredient)
    return ingredient
