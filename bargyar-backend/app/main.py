import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .errors import register_error_handlers
from .routers import chat, health, plants
from .settings import ALLOWED_ORIGINS

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

API_PREFIX = "/api/v1"

app = FastAPI(
    title="Bargyar API",
    version="1.0.0",
    description="API تشخیص بیماری گیاه از روی عکس برگ. مستندات تعاملی در /docs.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
register_error_handlers(app)

app.include_router(health.router, prefix=API_PREFIX)
app.include_router(plants.router, prefix=API_PREFIX)
app.include_router(chat.router, prefix=API_PREFIX)

# نسخه‌های جایگزین آدرس: اگر وب‌سرور (nginx) پیشوند /api را حذف کند، بک‌اند باز هم جواب می‌دهد.
#   /api/v1/plants  (آدرس اصلی)   /v1/plants   /plants
for _alias in ("/v1", ""):
    app.include_router(health.router, prefix=_alias, include_in_schema=False)
    app.include_router(plants.router, prefix=_alias, include_in_schema=False)


@app.get("/", include_in_schema=False)
def root():
    return {"name": "Bargyar API", "version": "1.0.0", "docs": "/docs", "api": API_PREFIX}
