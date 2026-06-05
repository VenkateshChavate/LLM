"""File Upload API"""
from fastapi import APIRouter, UploadFile, File, Depends
from auth.dependencies import require_auth
import uuid, os
from core.config import settings

router = APIRouter()

@router.post("")
async def upload_file(file: UploadFile = File(...), user: dict = Depends(require_auth)):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_id = str(uuid.uuid4())
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    path = os.path.join(settings.UPLOAD_DIR, f"{file_id}.{ext}")
    content = await file.read()
    with open(path, "wb") as f:
        f.write(content)
    return {"file_id": file_id, "filename": file.filename, "size": len(content)}
