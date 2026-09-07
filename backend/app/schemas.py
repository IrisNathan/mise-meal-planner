from pydantic import BaseModel
from datetime import datetime, date as Date
from typing import Optional

class IngredientCreate(BaseModel):
    name: str
    default_unit: Optional[str] = None

class IngredientRead(IngredientCreate):
    id: int

    model_config = {"from_attributes": True}

class IngredientUpdate(BaseModel):
    name: Optional[str] = None
    default_unit: Optional[str] = None

class RecipeIngredientRead(BaseModel):
    quantity: float
    unit: str
    notes: Optional[str] = None
    ingredient: IngredientRead

    model_config = {"from_attributes": True}

class RecipeIngredientCreate(BaseModel):
    ingredient_id: int
    quantity: float
    unit: str
    notes: Optional[str] = None

class RecipeCreate(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    instructions: Optional[str] = None
    servings: int
    prep_minutes: int
    cook_minutes: int
    ingredients: list[RecipeIngredientCreate] = []

class RecipeRead(RecipeCreate):
    id: int
    created_at: datetime
    ingredients: list[RecipeIngredientRead]

    model_config = {"from_attributes": True}

class RecipeUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    instructions: Optional[str] = None
    servings: Optional[int] = None
    prep_minutes: Optional[int] = None
    cook_minutes: Optional[int] = None
    ingredients: Optional[list[RecipeIngredientCreate]] = None

class UserCreate(BaseModel):
    email: str
    password: str  # plain text - only ever exists here in memory

class UserRead(BaseModel):
    id: int
    email: str

    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type: str

class MealPlanCreate(BaseModel):
    name: str
    start_date: Date
    end_date: Date

class MealPlanEntryCreate(BaseModel):
    recipe_id: int
    date: Date
    meal_type: str
    servings_override: Optional[float] = None

class MealPlanEntryRead(BaseModel):
    id: int
    date: Date
    meal_type: str
    servings_override: Optional[float] = None
    recipe: RecipeRead

    model_config = {"from_attributes": True}

class MealPlanRead(MealPlanCreate):
    id: int
    entries: list[MealPlanEntryRead]

    model_config = {"from_attributes": True}

class MealPlanUpdate(BaseModel):
    name: Optional[str] = None
    start_date: Optional[Date] = None
    end_date: Optional[Date] = None

class MealPlanEntryUpdate(BaseModel):
    date: Optional[Date] = None
    meal_type: Optional[str] = None
    servings_override: Optional[float] = None

class ShoppingListItem(BaseModel):
    ingredient_name: str
    unit: str
    quantity: float

    model_config = {"from_attributes": True}
