from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MealPlan, MealPlanEntry, User
from app.schemas import (
    MealPlanCreate,
    MealPlanEntryCreate,
    MealPlanEntryRead,
    MealPlanEntryUpdate,
    MealPlanRead,
    MealPlanUpdate,
    ShoppingListItem,
)
from app.security import get_current_user
from app.shopping_list import build_shopping_list

router = APIRouter(prefix="/meal-plans")

@router.get("", response_model=list[MealPlanRead])
def list_meal_plans(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.execute(select(MealPlan).where(MealPlan.owner_id == current_user.id)).scalars().all()

@router.get("/{id}", response_model=MealPlanRead)
def get_meal_plan_by_id(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plan = db.get(MealPlan, id)
    if not plan or plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan not found")
    return plan

@router.get("/{id}/shopping-list", response_model=list[ShoppingListItem])
def get_shopping_list(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plan = db.get(MealPlan, id)
    if not plan or plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan not found")
    return build_shopping_list(plan)

@router.post("", response_model=MealPlanRead, status_code=status.HTTP_201_CREATED)
def create_meal_plan(
    plan_in: MealPlanCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    db_plan = MealPlan(**plan_in.model_dump(), owner_id=current_user.id)
    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    return db_plan

@router.put("/{id}", response_model=MealPlanRead)
def update_meal_plan(
    id: int, plan_in: MealPlanUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    plan = db.get(MealPlan, id)
    if not plan or plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan not found")
    for key, value in plan_in.model_dump(exclude_unset=True).items():
        setattr(plan, key, value)
    db.commit()
    db.refresh(plan)
    return plan

@router.delete("/{id}")
def delete_meal_plan(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    plan = db.get(MealPlan, id)
    if not plan or plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan not found")
    db.delete(plan)
    db.commit()
    return {"ok": True}

@router.post("/{plan_id}/entries", response_model=MealPlanEntryRead, status_code=status.HTTP_201_CREATED)
def create_meal_plan_entry(
    plan_id: int,
    entry_in: MealPlanEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = db.get(MealPlan, plan_id)
    if not plan or plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan not found")
    entry = MealPlanEntry(meal_plan_id=plan_id, **entry_in.model_dump())
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

@router.put("/entries/{entry_id}", response_model=MealPlanEntryRead)
def update_meal_plan_entry(
    entry_id: int,
    entry_in: MealPlanEntryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = db.get(MealPlanEntry, entry_id)
    if not entry or entry.meal_plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan entry not found")
    for key, value in entry_in.model_dump(exclude_unset=True).items():
        setattr(entry, key, value)
    db.commit()
    db.refresh(entry)
    return entry

@router.delete("/entries/{entry_id}")
def delete_meal_plan_entry(
    entry_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    entry = db.get(MealPlanEntry, entry_id)
    if not entry or entry.meal_plan.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meal plan entry not found")
    db.delete(entry)
    db.commit()
    return {"ok": True}
    
    