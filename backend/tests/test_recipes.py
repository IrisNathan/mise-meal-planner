from httpx import AsyncClient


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
    assert response.json()["title"] == "Tacos"
    assert response.json()["id"] is not None
    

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




