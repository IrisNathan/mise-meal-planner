import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status

from app.models import User
from app.security import get_current_user

router = APIRouter(prefix="/uploads")

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@router.post("/images")
async def upload_image(file: UploadFile, current_user: User = Depends(get_current_user)):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Unsupported file type")

    extension = Path(file.filename).suffix
    filename = f"{uuid.uuid4()}{extension}"
    contents = await file.read()
    (UPLOAD_DIR / filename).write_bytes(contents)

    return {"image_url": f"/uploads/{filename}"}
