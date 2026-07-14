from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime
from typing import Optional

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[UUID] = None

class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    company: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    avatar: Optional[str] = None
    weekly_digest: Optional[bool] = None
    workspace_activity: Optional[bool] = None
    realtime_alerts: Optional[bool] = None

class UserOut(BaseModel):
    id: UUID
    email: EmailStr
    plan: str
    subscription_status: str
    name: Optional[str] = None
    company: Optional[str] = None
    role: Optional[str] = None
    avatar: Optional[str] = None
    gender: Optional[str] = None
    dob: Optional[str] = None
    weekly_digest: bool = True
    workspace_activity: bool = True
    realtime_alerts: bool = True
    created_at: datetime

    class Config:
        from_attributes = True
