"""
تست سریع یک مدل بدون فرانت:
  python scripts/predict_cli.py potato مسیر/عکس.jpg
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.predict import build_diagnosis, prepare_image, probabilities  # noqa: E402
from app.registry import get_config, get_model  # noqa: E402

plant, img = sys.argv[1], Path(sys.argv[2])
cfg = get_config()[plant]
model = get_model(plant, cfg)
x = prepare_image(img.read_bytes(), model, cfg.get("preprocess", "rescale"))
disease, conf, alts = build_diagnosis(probabilities(model, x), cfg.get("classes", []))
print(json.dumps({"disease": disease, "confidence": conf, "alternatives": alts}, ensure_ascii=False, indent=2))
