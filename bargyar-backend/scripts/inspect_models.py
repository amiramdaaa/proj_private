"""
همه‌ی مدل‌های پوشه‌ی models را باز می‌کند و برای هر کدام این‌ها را چاپ می‌کند:
اندازه‌ی ورودی، تعداد خروجی (تعداد کلاس‌ها) و یک نمونه‌ی آماده برای models.json
اجرا:  python scripts/inspect_models.py
"""
import json
import re
from pathlib import Path

from tensorflow import keras

MODELS = Path(__file__).resolve().parent.parent / "models"


def guess_slug(stem: str) -> str:
    s = stem.lower()
    for junk in ("vgg16_", "_disease", "_model"):
        s = s.replace(junk, "")
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


for path in sorted([*MODELS.glob("*.keras"), *MODELS.glob("*.h5")]):
    print("=" * 60)
    print(path.name)
    try:
        m = keras.models.load_model(path, compile=False)
    except Exception as e:  # noqa: BLE001
        print("  خطا در بارگذاری:", e)
        continue
    n = m.output_shape[-1]
    print("  input_shape :", m.input_shape)
    print("  خروجی (تعداد کلاس):", n)
    snippet = {
        guess_slug(path.stem): {
            "file": path.name,
            "preprocess": "rescale",
            "classes": [f"class_{i}" for i in range(n if n > 1 else 2)],
        }
    }
    print("  نمونه برای models.json:")
    print(json.dumps(snippet, ensure_ascii=False, indent=2))
