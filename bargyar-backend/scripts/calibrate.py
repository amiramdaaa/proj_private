"""
با عکس‌های واقعی، ترتیب درست کلاس‌ها و نوع پیش‌پردازش (preprocess) مدل را پیدا می‌کند
و دقت را نشان می‌دهد.

۱) یک پوشه‌ی تست بسازید. هر زیرپوشه = یک بیماری (نام پوشه همان نام بیماری) با ۲۰ تا ۵۰ عکس:
     test_potato/
       Early_Blight/
       Healthy/
       Late_Blight/
       ...
   بهتر است عکس‌ها از قسمت Testing/Validation دیتاست باشند، نه عکس‌هایی که مدل با آن‌ها آموزش دیده.

۲) اجرا:
     python scripts/calibrate.py potato مسیر/test_potato
     (تعداد عکس از هر پوشه:  --n 50)
"""
import argparse
import re
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.predict import prepare_image  # noqa: E402
from app.registry import get_config, get_model  # noqa: E402

EXT = {".jpg", ".jpeg", ".png", ".webp"}
from app.predict import MODES


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


ap = argparse.ArgumentParser()
ap.add_argument("plant")
ap.add_argument("folder")
ap.add_argument("--n", type=int, default=30, help="حداکثر تعداد عکس از هر پوشه")
a = ap.parse_args()

cfg = get_config()[a.plant]
model = get_model(a.plant, cfg)
root = Path(a.folder)

files = {}
for d in sorted(p for p in root.iterdir() if p.is_dir()):
    fl = sorted(f for f in d.iterdir() if f.suffix.lower() in EXT)[: a.n]
    if fl:
        files[d.name] = fl
if not files:
    sys.exit("هیچ عکسی در زیرپوشه‌ها پیدا نشد.")


def predict_indices(mode: str) -> dict:
    res = {}
    for name, fl in files.items():
        xs = np.concatenate([prepare_image(f.read_bytes(), model, mode) for f in fl])
        out = np.asarray(model.predict(xs, verbose=0))
        res[name] = (out[:, 0] > 0.5).astype(int) if out.shape[1] == 1 else out.argmax(axis=1)
    return res


def score(preds: dict):
    """برای هر پوشه، پرتکرارترین خروجی را «شماره‌ی آن بیماری» فرض می‌کند."""
    maj = {n: int(np.bincount(p).argmax()) for n, p in preds.items()}
    total = sum(len(p) for p in preds.values())
    correct = sum(int((p == maj[n]).sum()) for n, p in preds.items())
    unique = len(set(maj.values())) / len(maj)  # اگر دو بیماری به یک شماره بخورند کمتر از ۱ می‌شود
    return (correct / total) * unique, maj


best = None
print(f"گیاه: {a.plant}  |  پوشه‌ها: {len(files)}  |  مجموع عکس‌ها: {sum(len(v) for v in files.values())}\n")
for mode in MODES:
    try:
        preds = predict_indices(mode)
    except Exception as e:  # noqa: BLE001
        print(f"  preprocess={mode:8s} خطا: {e}")
        continue
    s, maj = score(preds)
    print(f"  preprocess={mode:8s} امتیاز: {s * 100:5.1f}٪")
    if best is None or s > best[0]:
        best = (s, mode, maj, preds)

if best is None:
    sys.exit("هیچ حالتی اجرا نشد.")

s, mode, maj, preds = best
print(f"\nبهترین حالت: preprocess = \"{mode}\"  (امتیاز {s * 100:.1f}٪)\n")
print("هر پوشه چه شماره‌ای می‌گیرد:")
for n, p in preds.items():
    share = (p == maj[n]).mean() * 100
    print(f"  {n:30s} -> خروجی {maj[n]}   ({share:.0f}٪ عکس‌ها)")

classes = cfg.get("classes", [])
n_out = int(model.output_shape[-1]) if model.output_shape[-1] != 1 else 2
by_idx = {v: k for k, v in maj.items()}
print("\nمقایسه با models.json:")
ok = True
for i in range(n_out):
    cur = classes[i] if i < len(classes) else None
    cur_name = (cur.get("name") if isinstance(cur, dict) else cur) if cur else "(تعریف نشده)"
    obs = by_idx.get(i, "(پوشه‌ای به این شماره نخورد)")
    match = norm(cur_name) == norm(obs)
    ok &= match
    print(f"  {i}: models.json = {cur_name:28s} | آزمایش = {obs:28s} {'✓' if match else '✗'}")

if ok and s > 0.7:
    print("\nهمه چیز با models.json می‌خواند.")
else:
    print("\nترتیب پیشنهادی نام کلاس‌ها (در صورت ✗، ترتیب models.json را مطابق این اصلاح کنید):")
    print("  ", [by_idx.get(i, f"class_{i}") for i in range(n_out)])
    if s < 0.7:
        print("\nهشدار: امتیاز پایین است. ممکن است عکس‌های تست با مدل نخورند، یا خود مدل ضعیف باشد.")
