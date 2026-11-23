import os

MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "8")) * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_ORIGINS = [
    o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()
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
