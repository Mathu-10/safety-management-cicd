from pydantic import BaseModel, EmailStr
from typing import Optional

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Optional[str] = "employee"
    department_id: Optional[int] = None
    job_title: Optional[str] = "Safety Associate"
    phone: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

from app.schemas.user import UserOut
TokenResponse.model_rebuild()
