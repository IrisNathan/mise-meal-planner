# Mise

A recipe and meal planning app. Save your recipes, plan meals across a date range, and get a combined shopping list for the plan.

I built it to learn FastAPI, SQLAlchemy, TypeScript and React end to end.

## What it does

- Sign up, log in and reset your password. Auth uses a JWT in an httpOnly cookie.
- Create, edit and delete recipes with ingredients, quantities, units, servings, prep and cook times, and a photo.
- Create meal plans for a date range and drag recipes onto days.
- Override servings for any meal in a plan.
- Generate a shopping list for a plan. It scales each recipe by servings, converts units (tsp, tbsp and cups; g, kg, oz and lb), and adds up the same ingredient across recipes. You can check items off as you shop.

## Stack

**Backend:** Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL, Pydantic v2, pytest, ruff

**Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, react-hook-form, dnd-kit, Tailwind CSS, shadcn/ui, Vitest, Testing Library

**Tooling:** Docker Compose for local Postgres, GitHub Actions CI (lint and tests for both apps), API types generated from the FastAPI OpenAPI schema with openapi-typescript

## Run it locally

You need Docker, [uv](https://docs.astral.sh/uv/) and Node 20+.

**1. Start Postgres**

```bash
docker compose up -d
```

**2. Start the backend**

```bash
cd backend
echo "SECRET_KEY=any-long-random-string" > .env
uv sync --extra dev
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

The API runs at http://localhost:8000. Docs are at http://localhost:8000/docs.

**3. Start the frontend**

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:5173 and sign up. Vite proxies API calls to the backend.

There is no email service yet, so a password reset link is printed in the backend terminal.

## Tests

The backend tests use a separate `mise_test` database:

```bash
docker compose exec db createdb -U mise mise_test
cd backend
uv run --extra dev pytest
```

Frontend:

```bash
cd frontend
npx vitest run
```
