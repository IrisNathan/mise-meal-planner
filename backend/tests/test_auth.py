from httpx import AsyncClient

from app.schemas import UserRead


async def test_register_create_user(client: AsyncClient):
    response = await client.post("/auth/register", json={
        "email": "newuser@example.com",
        "password": "somepassword123"
    })
    assert response.status_code == 201
    body = response.json()
    assert "password" not in body
    assert UserRead(**body).email == "newuser@example.com"

async def test_register_duplicate_email_fails(client: AsyncClient):
    response = await client.post("/auth/register", json={
        "email": "test@example.com",
        "password": "whatever123",
    })
    assert response.status_code == 400

async def test_login_success_sets_cookie(client: AsyncClient):
    response = await client.post("/auth/login", json={
        "email": "test@example.com",
        "password": "testpass123",
    })
    assert response.status_code == 200
    assert UserRead(**response.json()).email == "test@example.com"
    assert "access_token" in response.cookies

async def test_login_wrong_password_fails(client: AsyncClient):
    response = await client.post("/auth/login", json={
        "email": "test@example.com",
        "password": "wrongpassword",
    })
    assert response.status_code == 401

async def test_login_nonexistant_email_fails(client: AsyncClient):
    response = await client.post("/auth/login", json={
        "email": "doesnotexist@example.com",
        "password": "whatever123"
    })
    assert response.status_code == 401

async def test_logout_clears_cookie(client: AsyncClient):
    response = await client.post("/auth/logout")
    assert response.status_code == 200
    assert response.json() == {"ok": True}
