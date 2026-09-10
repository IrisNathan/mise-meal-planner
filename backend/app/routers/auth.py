from datetime import UTC, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import PasswordResetConfirm, PasswordResetRequest, UserCreate, UserRead
from app.security import create_access_token, generate_reset_token, hash_password, hash_reset_token, verify_password

COOKIE_NAME = "access_token"
COOKIE_MAX_AGE = 60 * 60 * 24  # 24 hours


router = APIRouter(
    prefix="/auth"
)

@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register_user(email_in: UserCreate, db: Session = Depends(get_db)):
    existing_email = db.execute(select(User).where(User.email == email_in.email)).scalar_one_or_none()
    if existing_email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    db_user = User(email=email_in.email, hashed_password=hash_password(email_in.password))
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user

@router.post("/login", response_model=UserRead)
def login_user(email_in: UserCreate, response: Response, db: Session = Depends(get_db)):
    user = db.execute(select(User).where(User.email == email_in.email)).scalar_one_or_none()
    if not user or not verify_password(email_in.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(user.id)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=COOKIE_MAX_AGE,
    )
    return user

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key=COOKIE_NAME)
    return {"ok": True}
    
@router.post("/forgot-password")
def request_password_reset(request_in: PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.execute(select(User).where(User.email == request_in.email)).scalar_one_or_none()
    if user:
        token = generate_reset_token()
        user.reset_token_hash = hash_reset_token(token)
        user.reset_token_expires_at = datetime.now(UTC) + timedelta(minutes=30)
        db.commit()
        print(f"Password reset link: /reset-password?token={token}")
    return {"message": "If that email is registered, a reset link has been sent."}

@router.post("/reset-password")
def confirm_password_reset(request_in: PasswordResetConfirm, db:Session = Depends(get_db)):
    token_hash = hash_reset_token(request_in.token)
    user = db.execute(select(User).where(User.reset_token_hash == token_hash)).scalar_one_or_none()

    if not user or user.reset_token_expires_at is None or user.reset_token_expires_at < datetime.now(UTC):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset token")

    user.hashed_password = hash_password(request_in.new_password)
    user.reset_token_hash = None
    user.reset_token_expires_at = None
    db.commit()

    return {"message": "Password has been reset"}
    
    