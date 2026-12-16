"""تست راهکار درمان؛ به مدل واقعی نیاز ندارد."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.treatment import get_treatment  # noqa: E402


def test_wheat_fusarium_has_steps():
    t = get_treatment("wheat", "FusariumFootRot")
    assert t and len(t["steps"]) >= 3
    assert t["verification"] == "verified"
    assert "منبع" not in t["cause"]


def test_healthy_has_no_treatment():
    assert get_treatment("wheat", "HealthyLeaf") is None
    assert get_treatment("rice", "healthy") is None


def test_unknown_class_is_none():
    assert get_treatment("onion", "Bulb Rot") is None
    assert get_treatment("nope", "x") is None


def test_every_disease_class_in_models_json_is_covered_or_excluded():
    import json
    cfg = json.loads((ROOT / "data" / "models.json").read_text(encoding="utf-8"))
    excluded = {"Downy mildew", "Bulb_blight-D", "Bulb Rot"}
    for slug, plant in cfg.items():
        for c in plant["classes"]:
            if c["healthy"] or c["name"] in excluded:
                continue
            assert get_treatment(slug, c["name"]), f"{slug}/{c['name']}"
