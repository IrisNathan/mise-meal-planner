from datetime import date as Date
from datetime import datetime

from pydantic import BaseModel


class IngredientCreate(BaseModel):
    name: str
    default_unit: str | None = None

class IngredientRead(IngredientCreate):
    id: int

    model_config = {"from_attributes": True}

class IngredientUpdate(BaseModel):
    name: str | None = None
    default_unit: str | None = None

class RecipeIngredientRead(BaseModel):
    quantity: float
    unit: str
    notes: str | None = None
    ingredient: IngredientRead

    model_config = {"from_attributes": True}

class RecipeIngredientCreate(BaseModel):
    ingredient_id: int
    quantity: float
    unit: str
    notes: str | None = None

class RecipeCreate(BaseModel):
    title: str
    description: str | None = None
    image_url: str | None = None
    instructions: str | None = None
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
    title: str | None = None
    description: str | None = None
    image_url: str | None = None
    instructions: str | None = None
    servings: int | None = None
    prep_minutes: int | None = None
    cook_minutes: int | None = None
    ingredients: list[RecipeIngredientCreate] | None = None

class UserCreate(BaseModel):
    email: str
    password: str  # plain text - only ever exists here in memory

class PasswordResetRequest(BaseModel):
    email: str

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str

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
    servings_override: float | None = None

class MealPlanEntryRead(BaseModel):
    id: int
    date: Date
    meal_type: str
    servings_override: float | None = None
    recipe: RecipeRead

    model_config = {"from_attributes": True}

class MealPlanRead(MealPlanCreate):
    id: int
    entries: list[MealPlanEntryRead]

    model_config = {"from_attributes": True}

class MealPlanUpdate(BaseModel):
    name: str | None = None
    start_date: Date | None = None
    end_date: Date | None = None

class MealPlanEntryUpdate(BaseModel):
    date: Date | None = None
    meal_type: str | None = None
    servings_override: float | None = None

class ShoppingListItem(BaseModel):
    ingredient_name: str
    unit: str
    quantity: float

    model_config = {"from_attributes": True}
