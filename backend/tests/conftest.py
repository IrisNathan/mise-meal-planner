import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from sqlalchemy import text

from app.database import Base, get_db
from app.main import app
from app.models import User
from app.security import get_current_user, hash_password

TEST_DATABASE_URL = "postgresql://mise:mise@localhost:5432/mise_test"

engine = create_engine(TEST_DATABASE_URL)
TestingSessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

def override_get_current_user():
    db = TestingSessionLocal()
    try:
        return db.query(User).filter(User.email == "test@example.com").first()
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
app.dependency_overrides[get_current_user] = override_get_current_user


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    import app.models  # noqa: F401 — registers all models on Base
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(autouse=True)
def clean_tables():
    yield
    with engine.connect() as conn:
        table_names = ", ".join(
            t.name for t in reversed(Base.metadata.sorted_tables)
        )
        conn.execute(text(f"TRUNCATE {table_names} RESTART IDENTITY CASCADE"))
        conn.commit()


@pytest.fixture(autouse=True)
def seed_user():
    db = TestingSessionLocal()
    try:
        user = User(email="test@example.com", hashed_password=hash_password("testpass123"))
        db.add(user)
        db.commit()
    finally:
        db.close()


@pytest.fixture
async def client() -> AsyncClient:
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as ac:
        yield ac
