from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    database_url: str = "postgresql://mise:mise@localhost:5432/mise"
    secret_key: str


settings = Settings()
