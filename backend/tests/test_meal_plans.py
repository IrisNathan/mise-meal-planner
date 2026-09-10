from datetime import date

from httpx import AsyncClient

from app.models import MealPlan, User
from app.schemas import (
    IngredientRead,
    MealPlanEntryRead,
    MealPlanRead,
    RecipeRead,
    ShoppingListItem,
)
from app.security import hash_password
from tests.conftest import TestingSessionLocal


async def create_recipe(client: AsyncClient, ingredients=None):
    response = await client.post("/recipes", json={
        "title": "Test Recipe",
        "servings": 4,
        "prep_minutes": 10,
        "cook_minutes": 20,
        "ingredients": ingredients or []
    })
    return RecipeRead(**response.json())

async def create_meal_plan(client: AsyncClient):
    response = await client.post("/meal-plans", json={
        "name": "Test Plan",
        "start_date": "2026-09-01",
        "end_date": "2026-09-07",
    })
    return MealPlanRead(**response.json())

async def test_list_meal_plans_empty(client: AsyncClient):
    response = await client.get("/meal-plans")
    assert response.status_code == 200
    assert response.json() == []

async def test_create_meal_plan(client: AsyncClient):
    plan = await create_meal_plan(client)
    assert plan.name == "Test Plan"
    assert plan.id is not None

async def test_get_meal_plan_by_id(client: AsyncClient):
    plan = await create_meal_plan(client)
    response = await client.get(f"/meal-plans/{plan.id}")
    assert response.status_code == 200
    assert MealPlanRead(**response.json()).name == "Test Plan"

async def test_get_meal_plan_not_found(client: AsyncClient):
    response = await client.get("/meal-plans/9999")
    assert response.status_code == 404

async def test_update_meal_plan(client: AsyncClient):
    plan = await create_meal_plan(client)
    response = await client.put(f"/meal-plans/{plan.id}", json={"name": "Renamed Plan"})
    assert response.status_code == 200
    assert MealPlanRead(**response.json()).name == "Renamed Plan"

async def test_delete_meal_plan(client: AsyncClient):
    plan = await create_meal_plan(client)
    delete_response = await client.delete(f"/meal-plans/{plan.id}")
    assert delete_response.status_code == 200
    get_response = await client.get(f"/meal-plans/{plan.id}")
    assert get_response.status_code == 404

async def test_cannot_access_other_users_meal_plan(client: AsyncClient):
    db = TestingSessionLocal()
    try:
        other_user = User(email="other@example.com", hashed_password=hash_password("whatever123"))
        db.add(other_user)
        db.flush()
        other_plan = MealPlan(
            owner_id=other_user.id,
            name="Someone Else's Plan",
            start_date=date(2026, 1, 1),
            end_date=date(2026, 1, 7),
        )
        db.add(other_plan)
        db.commit()
        other_plan_id = other_plan.id
    finally:
        db.close()

    response = await client.get(f"/meal-plans/{other_plan_id}")
    assert response.status_code == 404

async def test_create_meal_plan_entry(client: AsyncClient):
    plan = await create_meal_plan(client)
    recipe = await create_recipe(client)
    response = await client.post(f"/meal-plans/{plan.id}/entries", json={
        "recipe_id": recipe.id,
        "date": "2026-09-02",
        "meal_type": "dinner",
    })
    assert response.status_code == 201
    assert MealPlanEntryRead(**response.json()).recipe.id == recipe.id

async def test_update_meal_plan_entry_servings_override(client: AsyncClient):
    plan = await create_meal_plan(client)
    recipe = await create_recipe(client)
    create_response = await client.post(f"/meal-plans/{plan.id}/entries", json={
        "recipe_id": recipe.id,
        "date": "2026-09-02",
        "meal_type": "dinner",
    })
    entry = MealPlanEntryRead(**create_response.json())

    response = await client.put(f"/meal-plans/entries/{entry.id}", json={"servings_override": 6})
    assert response.status_code == 200
    assert MealPlanEntryRead(**response.json()).servings_override == 6

async def test_delete_meal_plan_entry(client: AsyncClient):
    plan = await create_meal_plan(client)
    recipe = await create_recipe(client)
    create_response = await client.post(f"/meal-plans/{plan.id}/entries", json={
        "recipe_id": recipe.id,
        "date": "2026-09-02",
        "meal_type": "dinner",
    })
    entry = MealPlanEntryRead(**create_response.json())
    delete_response = await client.delete(f"/meal-plans/entries/{entry.id}")
    assert delete_response.status_code == 200

    plan_response = MealPlanRead(**(await client.get(f"/meal-plans/{plan.id}")).json())
    assert entry.id not in [e.id for e in plan_response.entries]

async def test_shopping_list_endpoint(client: AsyncClient):
    ingredient_response = await client.post("/ingredients", json={
        "name": "flour",
        "default_unit": "cup"
    })
    ingredient = IngredientRead(**ingredient_response.json())
    recipe = await create_recipe(client, ingredients=[{
        "ingredient_id": ingredient.id, "quantity": 2, "unit": "cup"
    },
    ])
    plan = await create_meal_plan(client)
    await client.post(f"/meal-plans/{plan.id}/entries", json={
        "recipe_id": recipe.id,
        "date": "2026-09-02",
        "meal_type": "dinner",
    })
    response = await client.get(f"/meal-plans/{plan.id}/shopping-list")
    assert response.status_code == 200
    items = [ShoppingListItem(**item) for item in response.json()]
    assert len(items) == 1
    assert items[0].ingredient_name == "flour"
    assert items[0].unit == "cups"
    assert items[0].quantity == 2

async def test_shopping_list_not_found(client: AsyncClient):
    response = await client.get("/meal-plans/9999/shopping-list")
    assert response.status_code == 404
