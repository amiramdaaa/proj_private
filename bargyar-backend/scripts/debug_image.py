"""
چند عکس را با هر سه نوع پیش‌پردازش به مدل می‌دهد و احتمال کلاس‌ها را چاپ می‌کند.
برای وقتی که مدل «برای همه‌ی عکس‌ها یک جواب» می‌دهد.

  python scripts/debug_image.py potato عکس1.jpg عکس2.jpg عکس3.jpg

عکس‌ها را از بیماری‌های مختلف انتخاب کنید (مثلاً یکی سالم، یکی بلایت دیررس، ...).
نوع پیش‌پردازشی که برای عکس‌های مختلف جواب‌های مختلف می‌دهد، احتمالاً درست است.
"""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.predict import describe_class, prepare_image, probabilities  # noqa: E402
from app.registry import get_config, get_model  # noqa: E402

if len(sys.argv) < 3:
    sys.exit("استفاده:  python scripts/debug_image.py <گیاه> <عکس1> [عکس2 ...]")

plant, images = sys.argv[1], [Path(p) for p in sys.argv[2:]]
cfg = get_config()[plant]
model = get_model(plant, cfg)
classes = cfg.get("classes", [])

print(f"مدل: {cfg['file']}")
print(f"ورودی: {model.input_shape} | خروجی: {model.output_shape}")
print("نوع اولین لایه‌ها:", [l.__class__.__name__ for l in model.layers[:4]])
print("  (اگر Rescaling یا Lambda/Preprocess می‌بینید، احتمالاً preprocess باید none باشد)")
print(f"preprocess فعلی در models.json: {cfg.get('preprocess', 'rescale')}\n")


def label(i: int) -> str:
    return describe_class(classes[i] if i < len(classes) else None, i)["name"]


from app.predict import MODES
for mode in MODES:
    print(f"=== preprocess = {mode} ===")
    tops = []
    for img in images:
        try:
            x = prepare_image(img.read_bytes(), model, mode)
            probs = probabilities(model, x)
        except Exception as e:  # noqa: BLE001
            print(f"  {img.name}: خطا: {e}")
            continue
        order = np.argsort(probs)[::-1][:3]
        tops.append(int(order[0]))
        parts = " | ".join(f"{label(int(i))} {probs[i] * 100:.1f}%" for i in order)
        print(f"  {img.name:25s} {parts}")
    distinct = len(set(tops))
    flag = "  ⚠ همه‌ی عکس‌ها یک جواب گرفتند (احتمالاً این حالت غلط است)" if len(tops) > 1 and distinct == 1 else ""
    print(f"  تعداد جواب‌های متفاوت: {distinct} از {len(tops)}{flag}\n")
