from fastapi import APIRouter

from ..registry import loaded_plants
from ..schemas import Health

router = APIRouter(tags=["health"])


@router.get("/health", response_model=Health, summary="وضعیت سرور")
def health():
    return {"status": "ok", "loaded_models": loaded_plants()}
