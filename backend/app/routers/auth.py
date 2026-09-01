from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.security import hash_password, verify_password, create_access_token
from app.schemas import UserCreate, UserRead, Token
from app.models import User
from app.database import get_db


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

@router.post("/login", response_model=Token, status_code=status.HTTP_200_OK)
def login_user(email_in: UserCreate, db: Session = Depends(get_db)):
    user_email_lookup = db.execute(select(User).where(User.email == email_in.email)).scalar_one_or_none()
    if not user_email_lookup or not verify_password(email_in.password, user_email_lookup.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid request")

    token = create_access_token(user_email_lookup.id) 
    return Token(access_token=token, token_type="bearer")
    
    
    
    