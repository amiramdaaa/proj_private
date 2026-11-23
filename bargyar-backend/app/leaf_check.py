"""بررسی اولیه: آیا در عکس برگ هست؟  (قبل از تشخیص بیماری)

روش اصلی: مدل YOLOv8 تشخیص برگ (نوت‌بوک leaf-detection-w-ultralytics-yolov8)؛ یک کلاس به نام `leaf`.
اگر فایل مدل روی سرور نباشد (حالت auto)، به بررسی ساده‌ی رنگ (درصد پیکسل سبز) برمی‌گردیم.

حالت‌ها با متغیر محیطی LEAF_CHECK:
  auto  (پیش‌فرض)  مدل YOLO؛ اگر نبود بررسی رنگ
  model            فقط مدل YOLO (اگر فایل نبود خطای ۵۰۳)
  color            فقط بررسی رنگ
  off              بدون بررسی
"""
import io
import logging
import threading
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageOps

from .registry import MODELS_DIR
from .settings import LEAF_CHECK_MODE, LEAF_MIN_CONF, LEAF_MIN_GREEN, LEAF_MODEL_FILE

log = logging.getLogger("bargyar")

_model = None
_model_lock = threading.Lock()  # Ultralytics predictor برای اجرای هم‌زمان ایمن نیست
_warned_fallback = False


class LeafModelUnavailable(Exception):
    """مدل تشخیص برگ بارگذاری یا اجرا نشد."""


@dataclass
class LeafCheck:
    ok: bool
    method: str         # "model" یا "color"
    detail: str         # برای لاگ
    count: int = 0      # تعداد برگ‌های پیدا‌شده (فقط مدل)
    confidence: float = 0.0  # بیشترین اطمینان (فقط مدل)


# ---------------------------------------------------------------- مدل YOLO
def _load_detector():
    global _model
    with _model_lock:
        if _model is not None:
            return _model
        path = MODELS_DIR / LEAF_MODEL_FILE
        if not path.exists():
            raise LeafModelUnavailable(f"فایل مدل تشخیص برگ پیدا نشد: {path}")
        try:
            from ultralytics import YOLO  # import سنگین است؛ فقط هنگام نیاز

            m = YOLO(str(path))
        except Exception as e:
            raise LeafModelUnavailable(f"بارگذاری مدل تشخیص برگ ناموفق بود: {type(e).__name__}: {e}")
        if getattr(m, "task", "detect") != "detect":
            raise LeafModelUnavailable(f"مدل تشخیص برگ باید از نوع detect باشد، نه {m.task}.")
        _model = m
        log.info("leaf detector loaded: %s", path.name)
        return _model


def _check_model(img: Image.Image) -> LeafCheck:
    model = _load_detector()
    try:
        with _model_lock:
            res = model.predict(img, conf=LEAF_MIN_CONF, verbose=False)[0]  # imgsz همان مقدار زمان آموزش
        confs = res.boxes.conf.cpu().numpy() if res.boxes is not None else np.array([])
    except Exception as e:
        raise LeafModelUnavailable(f"اجرای مدل تشخیص برگ ناموفق بود: {type(e).__name__}: {e}")
    best = float(confs.max()) if len(confs) else 0.0
    return LeafCheck(
        ok=len(confs) > 0, method="model", count=int(len(confs)), confidence=best,
        detail=f"yolo leaves={len(confs)} best={best * 100:.0f}% (conf>={LEAF_MIN_CONF})",
    )


# ---------------------------------------------------------------- بررسی رنگ (جایگزین)
_SIZE = 160


def _deg(d: float) -> float:
    return d * 255.0 / 360.0  # مقیاس Hue در PIL از ۰ تا ۲۵۵ است


def _check_color(img: Image.Image) -> LeafCheck:
    small = img.copy()
    small.thumbnail((_SIZE, _SIZE))
    hsv = np.asarray(small.convert("HSV"), dtype="float32")
    h, s, v = hsv[..., 0], hsv[..., 1] / 255.0, hsv[..., 2] / 255.0

    green = (h >= _deg(35)) & (h <= _deg(170)) & (s >= 0.20) & (v >= 0.12)
    diseased = (h >= _deg(15)) & (h < _deg(35)) & (s >= 0.35) & (v >= 0.20)  # زرد/نارنجی/قهوه‌ای

    g, d = float(green.mean()), float(diseased.mean())
    ok = g >= LEAF_MIN_GREEN or (g >= LEAF_MIN_GREEN / 3 and g + d >= 0.30)
    return LeafCheck(ok=ok, method="color", detail=f"color green={g * 100:.1f}% diseased={d * 100:.1f}%")


# ---------------------------------------------------------------- ورودی اصلی
def ensure_leaf(image_bytes: bytes) -> "LeafCheck | None":
    """None یعنی بررسی خاموش است. اگر فایل عکس نباشد Exception می‌دهد.
    اگر mode=model باشد و مدل در دسترس نباشد LeafModelUnavailable می‌دهد."""
    global _warned_fallback
    if LEAF_CHECK_MODE == "off":
        return None

    img = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes))).convert("RGB")

    if LEAF_CHECK_MODE in ("auto", "model"):
        try:
            return _check_model(img)
        except LeafModelUnavailable as e:
            if LEAF_CHECK_MODE == "model":
                raise
            if not _warned_fallback:
                log.warning("%s → به‌جای آن از بررسی ساده‌ی رنگ استفاده می‌شود.", e)
                _warned_fallback = True
    return _check_color(img)
