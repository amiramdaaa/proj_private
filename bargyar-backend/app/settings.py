import os
from pathlib import Path

from dotenv import load_dotenv

# فایل .env کنار پوشه‌ی بک‌اند (اختیاری). متغیرهای واقعی محیط همیشه اولویت دارند.
load_dotenv(Path(__file__).resolve().parent.parent / ".env", override=False)

MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "8")) * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_ORIGINS = [
    o.strip() for o in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",") if o.strip()
]

# بررسی وجود برگ در عکس (قبل از تشخیص بیماری): auto | model | color | off
# auto: مدل YOLO تشخیص برگ؛ اگر فایلش نبود بررسی ساده‌ی رنگ. (مقدارهای قدیمی on/off هم پذیرفته می‌شوند)
_mode = os.getenv("LEAF_CHECK", "auto").strip().lower()
LEAF_CHECK_MODE = {"on": "auto", "true": "auto", "1": "auto", "0": "off", "false": "off", "no": "off"}.get(_mode, _mode)
if LEAF_CHECK_MODE not in ("auto", "model", "color", "off"):
    LEAF_CHECK_MODE = "auto"
# نام فایل مدل تشخیص برگ داخل پوشه‌ی models (همان best.pt نوت‌بوک آموزش)
LEAF_MODEL_FILE = os.getenv("LEAF_MODEL_FILE", "leaf_detector.pt")
# حداقل اطمینان تشخیص برگ (۰ تا ۱)؛ نوت‌بوک شما هم با 0.25 ارزیابی کرده است
LEAF_MIN_CONF = float(os.getenv("LEAF_MIN_CONF", "0.25"))
# فقط برای حالت جایگزین (بررسی رنگ): حداقل نسبت پیکسل سبز
LEAF_MIN_GREEN = float(os.getenv("LEAF_MIN_GREEN", "0.10"))

# ---- چت‌بات (مرحله ۳): مدل زبانی با رابط OpenAI-compatible ----
# مثال‌ها:  LLM_BASE_URL=https://api.openai.com/v1   یا   LLM_BASE_URL=http://localhost:11434/v1 (Ollama)
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "").strip()
LLM_API_KEY = os.getenv("LLM_API_KEY", "").strip()
LLM_MODEL = os.getenv("LLM_MODEL", "").strip()
LLM_TIMEOUT = float(os.getenv("LLM_TIMEOUT", "30"))
LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "600"))
# حداکثر تعداد درخواست چت در دقیقه برای هر IP (۰ یعنی بدون محدودیت)
CHAT_RATE_LIMIT_PER_MIN = int(os.getenv("CHAT_RATE_LIMIT_PER_MIN", "20"))
