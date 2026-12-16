from typing import Literal, Optional

from pydantic import BaseModel, Field

Severity = Literal["none", "low", "medium", "high"]


class Disease(BaseModel):
    index: int = Field(description="شماره‌ی خروجی مدل برای این کلاس")
    name: str = Field(description="نام اصلی کلاس (انگلیسی)")
    label: str = Field(description="نام فارسی برای نمایش")
    healthy: bool
    severity: Severity
    description: str


class Plant(BaseModel):
    slug: str
    name: str
    latin_name: Optional[str] = None
    available: bool = Field(description="آیا فایل مدل این گیاه روی سرور هست؟")
    diseases_count: int = Field(description="تعداد بیماری‌های قابل تشخیص (بدون حالت سالم)")


class PlantDetail(Plant):
    diseases: list[Disease]


class Alternative(BaseModel):
    index: int
    name: str
    label: str
    confidence: float


class Treatment(BaseModel):
    category: str = Field(default="", description="نوع بیماری یا آفت")
    cause: str = ""
    steps: list[str] = Field(description="راهکارهای درمان و کنترل، هر مورد یک خط")
    verification: str = Field(description="verified | partially_verified | unverified | not_checked")
    note: str = ""


class Diagnosis(BaseModel):
    plant: str
    disease: Disease
    treatment: Optional[Treatment] = None
    confidence: float = Field(ge=0, le=1, description="اطمینان مدل به نتیجه، بین ۰ و ۱")
    alternatives: list[Alternative]


class ErrorBody(BaseModel):
    code: str
    message: str
    details: Optional[list[dict]] = None


class ErrorResponse(BaseModel):
    error: ErrorBody


class Health(BaseModel):
    status: str
    loaded_models: list[str]
