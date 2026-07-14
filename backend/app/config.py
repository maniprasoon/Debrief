import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    # App Settings
    PROJECT_NAME: str = "Debrief API"
    API_V1_STR: str = "/api/v1"
    
    # Environment Variables
    DATABASE_URL: str = Field(default="postgresql://postgres:postgres@localhost:5432/debrief")
    JWT_SECRET: str = Field(default="debrief_super_secret_jwt_signing_key_change_me_in_production")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    GROQ_API_KEY: str = Field(default="")
    STRIPE_SECRET_KEY: str = Field(default="")
    STRIPE_WEBHOOK_SECRET: str = Field(default="")
    STRIPE_PRICE_ID_PRO: str = Field(default="")
    FRONTEND_URL: str = Field(default="http://localhost:3000")
    
    # Embedding model settings
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    SIMILARITY_THRESHOLD: float = 0.82

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
