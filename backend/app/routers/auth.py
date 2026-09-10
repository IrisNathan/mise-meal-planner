from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserRead
from app.security import create_access_token, hash_password, verify_password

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
    
    
    
    