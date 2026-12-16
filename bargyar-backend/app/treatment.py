"""راهکار درمان و کنترل هر بیماری، از روی پایگاه دانش (data/plant_knowledge.json)."""
import logging
import re
from typing import Optional

from .chat.knowledge import load_kb

log = logging.getLogger("bargyar")

_SOURCE_NOTE = re.compile(r"\s*\((?:منبع|source)[^)]*\)", re.IGNORECASE)


def _steps(control: str) -> list[str]:
    parts = re.split(r"[؛;]\s*", control)
    return [p.strip().rstrip(".").strip() for p in parts if p.strip().rstrip(".").strip()]


def get_treatment(plant_slug: str, model_class: str) -> Optional[dict]:
    """اگر برای این کلاس راهکاری ثبت شده باشد برمی‌گرداند، وگرنه None (مثلاً برگ سالم)."""
    try:
        for plant in load_kb()["plants"]:
            if plant["slug"] != plant_slug:
                continue
            for c in plant["classes"]:
                if c["model_class"] != model_class:
                    continue
                control = (c.get("control") or "").strip()
                if c.get("healthy") or len(control) < 5:
                    return None
                return {
                    "category": c.get("category_fa", ""),
                    "cause": _SOURCE_NOTE.sub("", c.get("cause") or "").strip(),
                    "steps": _steps(control),
                    "verification": c.get("verification_status", "not_checked"),
                    "note": c.get("verification_note", "") or "",
                }
    except Exception:  # نبود یا خرابی پایگاه دانش نباید تشخیص را از کار بیندازد
        log.exception("treatment lookup failed for %s/%s", plant_slug, model_class)
    return None
