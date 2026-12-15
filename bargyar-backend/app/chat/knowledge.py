"""بارگذاری پایگاه دانش (data/plant_knowledge.json) و ساخت متن زمینه برای مدل."""
import json
from functools import lru_cache
from pathlib import Path

KB_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "plant_knowledge.json"

STATUS_FA = {
    "verified": "تأیید شده",
    "partially_verified": "تأیید جزئی (به یادداشت توجه کن)",
    "unverified": "تأیید نشده",
    "not_checked": "بررسی نشده",
}


@lru_cache(maxsize=1)
def load_kb() -> dict:
    return json.loads(KB_PATH.read_text(encoding="utf-8"))


def plants_index() -> dict[str, dict]:
    return {p["slug"]: p for p in load_kb()["plants"]}


def find_class(class_id: str) -> tuple[dict, dict] | None:
    for p in load_kb()["plants"]:
        for c in p["classes"]:
            if c["id"] == class_id:
                return p, c
    return None


def _class_line(c: dict) -> str:
    parts = [
        f"- {c['id']} | {c['label_fa']} (نام مدل: {c['model_class']})",
        f"نوع: {c['category_fa']}",
        f"شدت: {c['severity']}",
        f"وضعیت: {STATUS_FA.get(c['verification_status'], c['verification_status'])}",
    ]
    if not c["healthy"]:
        parts += [f"علائم: {c['symptoms']}", f"علت: {c['cause']}", f"کنترل: {c['control']}"]
    if c.get("verification_note"):
        parts.append(f"یادداشت تأیید: {c['verification_note']}")
    return " | ".join(parts)


def plant_block(plant: dict) -> str:
    lines = [f"## {plant['name_fa']} ({plant['latin']}) - slug: {plant['slug']}"]
    lines += [_class_line(c) for c in plant["classes"]]
    excluded = load_kb().get("excluded_classes", {}).get(plant["slug"], [])
    if excluded:
        lines.append(
            "بیماری‌های زیر در این پایگاه دانش پوشش داده نشده‌اند؛ اگر کاربر پرسید، بگو و به کارشناس محلی ارجاع بده: "
            + "، ".join(excluded)
        )
    return "\n".join(lines)


def plants_summary() -> str:
    return "\n".join(f"- {p['slug']}: {p['name_fa']}" for p in load_kb()["plants"])
