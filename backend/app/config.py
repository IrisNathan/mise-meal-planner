from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://mise:mise@localhost:5432/mise"

    class Config:
        env_file = ".env"


settings = Settings()
