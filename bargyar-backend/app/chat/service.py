"""منطق اصلی چت: ایمنی، ساخت زمینه از پایگاه دانش، فراخوانی مدل، فیلتر خروجی."""
import logging

from ..errors import ApiError
from .knowledge import find_class, load_kb, plant_block, plants_index, plants_summary
from .llm import LLMError, get_llm
from .prompt import build_system_prompt
from .safety import DOSE_BLOCKED_TEXT, EMERGENCY_TEXT, contains_dose, is_emergency
from .schemas import ChatRequest, ChatResponse

log = logging.getLogger("bargyar.chat")


def _knowledge_block(req: ChatRequest) -> tuple[str, str | None, list[dict]]:
    """زمینه‌ی پایگاه دانش، slug گیاه، و کلاس‌های مرتبط با تشخیص عکس."""
    lines: list[str] = []
    plant_slug = req.plant_slug
    diagnosed_classes: list[dict] = []

    if req.plant_slug and req.plant_slug not in plants_index():
        raise ApiError(404, "plant_not_found", f"گیاه «{req.plant_slug}» در پایگاه دانش پیدا نشد.")

    if req.diagnosis:
        found = find_class(req.diagnosis.class_id)
        if found is None or found[0]["slug"] != req.diagnosis.plant_slug:
            raise ApiError(422, "invalid_diagnosis", "کلاس تشخیص با گیاه داده‌شده مطابقت ندارد.")
        plant, cls = found
        plant_slug = plant["slug"]
        diagnosed_classes.append(cls)
        pct = round(req.diagnosis.confidence * 100)
        lines.append(
            f"نتیجه‌ی تشخیص عکس: گیاه {plant['name_fa']}، کلاس «{cls['label_fa']}» ({cls['id']})، اطمینان {pct}٪."
        )
        if req.diagnosis.confidence < 0.6:
            lines.append("اطمینان این تشخیص پایین است؛ آن را قطعی نگو و از کاربر عکس واضح‌تر بخواه.")

    if plant_slug:
        lines.append(plant_block(plants_index()[plant_slug]))
    else:
        lines.append("گیاه کاربر هنوز مشخص نیست. گیاهان پوشش‌داده‌شده:\n" + plants_summary())
    return "\n".join(lines), plant_slug, diagnosed_classes


def _sources(reply: str, plant_slug: str | None, diagnosed: list[dict]) -> list[str]:
    ids = [c["id"] for c in diagnosed]
    if plant_slug:
        for c in plants_index()[plant_slug]["classes"]:
            if c["label_fa"] and c["label_fa"] in reply and c["id"] not in ids:
                ids.append(c["id"])
    return ids


def answer(req: ChatRequest) -> ChatResponse:
    last_user = next((m.content for m in reversed(req.messages) if m.role == "user"), "")

    # ۱. اورژانس: قبل از هر کاری و بدون فراخوانی مدل
    if is_emergency(last_user):
        return ChatResponse(reply=EMERGENCY_TEXT, plant_slug=req.plant_slug, sources=[], safety="emergency")

    # ۲. زمینه‌ی پایگاه دانش
    knowledge, plant_slug, diagnosed = _knowledge_block(req)
    system = build_system_prompt(knowledge)

    # ۳. تاریخچه‌ی گفتگو (همان ۲۰ پیام مجاز درخواست)
    messages = [{"role": "system", "content": system}]
    messages += [{"role": m.role, "content": m.content} for m in req.messages]

    # ۴. فراخوانی مدل
    try:
        reply = get_llm().complete(messages)
    except LLMError:
        raise ApiError(503, "chat_unavailable", "سرویس چت در دسترس نیست. کمی بعد دوباره تلاش کنید.")

    # ۵. فیلتر خروجی: اگر مدل دوز عددی داد، جایگزین کن
    safety = "ok"
    if contains_dose(reply):
        reply = DOSE_BLOCKED_TEXT
        safety = "dose_blocked"
        log.warning("dose pattern blocked in model reply")

    return ChatResponse(
        reply=reply,
        plant_slug=plant_slug,
        sources=_sources(reply, plant_slug, diagnosed),
        safety=safety,
    )
