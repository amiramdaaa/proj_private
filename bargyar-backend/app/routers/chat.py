from fastapi import APIRouter, Request

from ..chat.limiter import RateLimiter
from ..chat.schemas import ChatRequest, ChatResponse
from ..chat.service import answer
from ..errors import ApiError
from ..settings import CHAT_RATE_LIMIT_PER_MIN

router = APIRouter(prefix="/chat", tags=["chat"])
_limiter = RateLimiter(CHAT_RATE_LIMIT_PER_MIN)


@router.post(
    "",
    response_model=ChatResponse,
    summary="گفتگو درباره‌ی بیماری و آفات گیاهان",
    description=(
        "پیام‌های گفتگو را می‌گیرد (حداکثر ۲۰ پیام) و پاسخ را بر اساس پایگاه دانش بارگیار برمی‌گرداند. "
        "گفتگو روی سرور ذخیره نمی‌شود؛ تاریخچه را کلاینت می‌فرستد."
    ),
)
def chat(body: ChatRequest, request: Request):
    client = request.client.host if request.client else "unknown"
    if not _limiter.allow(client):
        raise ApiError(429, "rate_limited", "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.")
    return answer(body)
