import io

import numpy as np
from PIL import Image, ImageOps

DEFAULT_SIZE = 224


# همه‌ی حالت‌های پیش‌پردازش که می‌شود در models.json نوشت
MODES = [
    "rescale",       # تقسیم بر 255  (عدد 0 تا 1)
    "minus1to1",     # عدد -1 تا 1: InceptionV3، Xception، MobileNetV2، MobileNetV3 (بدون لایه‌ی داخلی)
    "vgg16",         # VGG16
    "resnet50",      # ResNet50 / ResNet101 / ResNet152
    "densenet",      # DenseNet
    "none",          # EfficientNet (و هر مدلی که پیش‌پردازش داخل خودش دارد)
]


def apply_preprocess(x: np.ndarray, mode: str) -> np.ndarray:
    if mode == "rescale":
        return x / 255.0
    if mode in ("minus1to1", "inception", "inception_v3", "xception", "mobilenet_v2"):
        return x / 127.5 - 1.0
    if mode == "vgg16":
        from tensorflow.keras.applications.vgg16 import preprocess_input
        return preprocess_input(x.copy())
    if mode in ("resnet50", "resnet"):
        from tensorflow.keras.applications.resnet50 import preprocess_input
        return preprocess_input(x.copy())
    if mode in ("densenet",):
        from tensorflow.keras.applications.densenet import preprocess_input
        return preprocess_input(x.copy())
    if mode in ("none", "efficientnet"):
        return x
    raise ValueError(f"preprocess نامعتبر: {mode}. حالت‌های مجاز: {', '.join(MODES)}")


def prepare_image(image_bytes: bytes, model, preprocess: str) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes))
    img = ImageOps.exif_transpose(img).convert("RGB")

    shape = model.input_shape  # مثل (None, 224, 224, 3)
    h, w = shape[1], shape[2]
    if not h or not w:
        h = w = DEFAULT_SIZE
    img = img.resize((int(w), int(h)), Image.BILINEAR)

    x = np.asarray(img, dtype="float32")
    x = apply_preprocess(x, preprocess)
    return x[None, ...]


def probabilities(model, x: np.ndarray) -> np.ndarray:
    out = np.asarray(model.predict(x, verbose=0))[0].astype("float64")
    if out.shape[0] == 1:  # مدل دودویی با یک خروجی sigmoid
        p = float(out[0])
        return np.array([1.0 - p, p])
    if not np.isclose(out.sum(), 1.0, atol=1e-3):  # اگر خروجی softmax نبود
        e = np.exp(out - out.max())
        out = e / e.sum()
    return out


def describe_class(entry, idx: int) -> dict:
    """
    یک کلاس در models.json می‌تواند فقط رشته (نام کلاس) یا شیء کامل باشد:
    {"name", "label_fa", "healthy", "severity", "description"}
    """
    if isinstance(entry, str):
        entry = {"name": entry}
    entry = entry or {}
    raw = entry.get("name") or f"class_{idx}"
    name = raw.replace("___", " - ").replace("_", " ")
    healthy = entry.get("healthy")
    if healthy is None:
        healthy = "healthy" in raw.lower() or "سالم" in raw
    return {
        "index": idx,
        "name": name,
        "label": entry.get("label_fa") or name,
        "healthy": bool(healthy),
        "severity": entry.get("severity", "none" if healthy else "medium"),
        "description": entry.get(
            "description",
            "برگ سالم به نظر می‌رسد." if healthy else "نشانه‌های این بیماری روی برگ دیده شد.",
        ),
    }


def _cls(classes: list, i: int):
    return classes[i] if i < len(classes) else None


def build_diagnosis(probs: np.ndarray, classes: list):
    """(بیماری برتر، اطمینان، دو گزینه‌ی بعدی) را برمی‌گرداند."""
    order = [int(i) for i in np.argsort(probs)[::-1]]
    top = order[0]
    disease = describe_class(_cls(classes, top), top)
    alternatives = []
    for i in order[1:3]:
        d = describe_class(_cls(classes, i), i)
        alternatives.append(
            {"index": i, "name": d["name"], "label": d["label"], "confidence": round(float(probs[i]), 4)}
        )
    return disease, round(float(probs[top]), 4), alternatives
