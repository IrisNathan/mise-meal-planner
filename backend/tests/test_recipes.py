from httpx import AsyncClient
from app.schemas import RecipeRead


async def test_list_recipes_empty(client: AsyncClient):
    response = await client.get("/recipes")
    assert response.status_code == 200
    assert response.json() == []

async def test_create_recipe(client: AsyncClient):
    create = await client.post("/recipes", json={
        "title": "Tacos",
        "servings": 4,
        "prep_minutes": 10,
        "cook_minutes": 30
    })
    recipe_id = create.json()["id"]
    assert create.status_code == 201
    response = await client.get(f"/recipes/{recipe_id}") 
    recipe = RecipeRead(**response.json())
    assert recipe.title == "Tacos"
    assert recipe.id is not None

async def test_update_recipe_title(client: AsyncClient):
    create = await client.post("/recipes", json={
        "title": "Tacos",
        "servings": 4,
        "prep_minutes": 10,
        "cook_minutes": 30,
    })
    recipe_id = create.json()["id"]

    response = await client.put(f"/recipes/{recipe_id}", json={
        "title": "Beef Tacos"
    })
    assert response.status_code == 200
    recipe = RecipeRead(**response.json())
    assert recipe.title == "Beef Tacos"
    assert recipe.servings == 4

async def test_update_recipe_not_found(client: AsyncClient):
    response = await client.put("/recipes/9999", json={"title": "Doesn't matter"})
    assert response.status_code == 404

async def test_update_recipe_replaces_ingredients(client: AsyncClient):
    old_ingredient = (await client.post("/ingredients", json={"name": "beef"})).json()
    new_ingredient = (await client.post("/ingredients", json={"name": "chicken"})).json()

    create = await client.post("/recipes", json={
        "title": "Tacos",
        "servings": 4,
        "prep_minutes": 10,
        "cook_minutes": 30,
        "ingredients": [{"ingredient_id": old_ingredient["id"], "quantity": 1, "unit": "lb"}],
    })
    recipe_id = create.json()["id"]

    response = await client.put(f"/recipes/{recipe_id}", json={
        "ingredients": [{"ingredient_id": new_ingredient["id"], "quantity": 2, "unit": "lb"}],
    })
    assert response.status_code == 200
    recipe = RecipeRead(**response.json())
    assert len(recipe.ingredients) == 1
    assert recipe.ingredients[0].ingredient.id == new_ingredient["id"]

async def test_get_recipe_by_id_not_found(client: AsyncClient):
    response = await client.get(f"/recipes/9999")
    assert response.status_code == 404


async def test_delete_recipe(client: AsyncClient):
    create = await client.post("/recipes", json={
    "title": "Tacos",
    "servings": 4,
    "prep_minutes": 10,
    "cook_minutes": 30
    })
    recipe_id = create.json()["id"]
    assert create.status_code == 201
    delete_response = await client.delete(f"/recipes/{recipe_id}")
    assert delete_response.status_code == 200
    response = await client.get(f"/recipes/{recipe_id}")
    assert response.status_code == 404

