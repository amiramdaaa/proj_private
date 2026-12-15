from typing import Literal, Optional

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class DiagnosisContext(BaseModel):
    plant_slug: str = Field(description="slug گیاه، مثل onion")
    class_id: str = Field(description="شناسه‌ی کلاس در پایگاه دانش، مثل onion.03")
    confidence: float = Field(ge=0, le=1, description="اطمینان مدل بین ۰ و ۱")


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)
    plant_slug: Optional[str] = Field(default=None, description="گیاهی که کاربر درباره‌ی آن می‌پرسد")
    diagnosis: Optional[DiagnosisContext] = None


class ChatResponse(BaseModel):
    reply: str
    plant_slug: Optional[str] = None
    sources: list[str] = Field(default_factory=list, description="شناسه‌ی کلاس‌هایی که پاسخ بر اساس آن‌هاست")
    safety: Literal["ok", "emergency", "dose_blocked"] = "ok"
