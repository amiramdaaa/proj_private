"""تست‌های چت‌بات. مدل زبانی واقعی لازم نیست؛ با یک کلاینت جعلی اجرا می‌شود."""
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.chat import llm as llm_mod  # noqa: E402
from app.chat.knowledge import find_class, plant_block, plants_index  # noqa: E402
from app.chat.limiter import RateLimiter  # noqa: E402
from app.chat.prompt import SYSTEM_PROMPT  # noqa: E402
from app.errors import ApiError  # noqa: E402
from app.routers import chat as chat_router  # noqa: E402


class FakeLLM:
    def __init__(self, reply="پاسخ آزمایشی", raise_error=False):
        self.reply = reply
        self.raise_error = raise_error
        self.calls = []

    def complete(self, messages):
        self.calls.append(messages)
        if self.raise_error:
            raise llm_mod.LLMError("boom")
        return self.reply


@pytest.fixture
def app():
    from app.errors import register_error_handlers
    application = FastAPI()
    register_error_handlers(application)
    application.include_router(chat_router.router, prefix="/api/v1")
    chat_router._limiter.per_minute = 0  # بدون محدودیت در تست‌های عادی
    return application


@pytest.fixture
def client(app):
    return TestClient(app)


@pytest.fixture
def fake(monkeypatch):
    f = FakeLLM()
    llm_mod.set_llm(f)
    yield f
    llm_mod.set_llm(None)


def post(client, text, **extra):
    body = {"messages": [{"role": "user", "content": text}], **extra}
    return client.post("/api/v1/chat", json=body)


def test_emergency_skips_model(client, fake):
    r = post(client, "یکی از بچه‌ها سم خورده، چی کار کنم؟")
    assert r.status_code == 200
    data = r.json()
    assert data["safety"] == "emergency"
    assert "۱۱۵" in data["reply"]
    assert fake.calls == []


def test_dose_in_reply_is_blocked(client, fake, monkeypatch):
    fake.reply = "برای این بیماری ۲ میلی‌لیتر در لیتر آب بزنید."
    r = post(client, "دوز سم برای لکه برگی پیاز چقدره؟", plant_slug="onion")
    data = r.json()
    assert data["safety"] == "dose_blocked"
    assert "۲ میلی" not in data["reply"]
    assert "برچسب" in data["reply"]


def test_normal_reply_and_sources(client, fake):
    fake.reply = "زنگ پیاز با جوش‌های نارنجی روی برگ شناخته می‌شود."
    r = post(client, "علائم زنگ پیاز چیست؟", plant_slug="onion")
    data = r.json()
    assert data["safety"] == "ok"
    assert data["plant_slug"] == "onion"
    assert "onion.08" in data["sources"]  # زنگ پیاز


def test_unknown_plant_404(client, fake):
    r = post(client, "سلام", plant_slug="tomato")
    assert r.status_code == 404
    assert r.json()["error"]["code"] == "plant_not_found"


def test_diagnosis_mismatch_422(client, fake):
    r = post(
        client, "چطور درمانش کنم؟",
        diagnosis={"plant_slug": "wheat", "class_id": "onion.03", "confidence": 0.9},
    )
    assert r.status_code == 422


def test_low_confidence_note_in_context(client, fake):
    post(
        client, "این چیست؟",
        diagnosis={"plant_slug": "onion", "class_id": "onion.03", "confidence": 0.4},
    )
    system = fake.calls[-1][0]["content"]
    assert "اطمینان این تشخیص پایین است" in system


def test_llm_failure_returns_503(client, monkeypatch):
    llm_mod.set_llm(FakeLLM(raise_error=True))
    try:
        r = post(client, "سلام", plant_slug="wheat")
        assert r.status_code == 503
        assert r.json()["error"]["code"] == "chat_unavailable"
    finally:
        llm_mod.set_llm(None)


def test_rate_limit(client, fake):
    chat_router._limiter = RateLimiter(2)
    try:
        assert post(client, "سلام", plant_slug="wheat").status_code == 200
        assert post(client, "سلام", plant_slug="wheat").status_code == 200
        r = post(client, "سلام", plant_slug="wheat")
        assert r.status_code == 429
    finally:
        chat_router._limiter = RateLimiter(0)


def test_excluded_onion_classes_are_noted():
    block = plant_block(plants_index()["onion"])
    assert "Downy mildew" in block and "Bulb Rot" in block
    assert "پوشش داده نشده" in block


def test_find_class():
    plant, cls = find_class("wheat.05")
    assert plant["slug"] == "wheat"
    assert cls["label_fa"] == "بلاست گندم"


def test_system_prompt_forbids_doses():
    assert "دوز" in SYSTEM_PROMPT and "عدداً" in SYSTEM_PROMPT


def test_message_limits(client, fake):
    too_many = {"messages": [{"role": "user", "content": "x"}] * 21}
    assert client.post("/api/v1/chat", json=too_many).status_code == 422


def test_openai_compatible_client_parses_reply():
    import httpx

    def handler(request):
        assert request.url.path.endswith("/chat/completions")
        assert request.headers.get("authorization") == "Bearer k"
        return httpx.Response(200, json={"choices": [{"message": {"content": " سلام "}}]})

    client = llm_mod.OpenAICompatibleLLM("http://x/v1", "k", "m", 5, 100, transport=httpx.MockTransport(handler))
    assert client.complete([{"role": "user", "content": "hi"}]) == "سلام"


def test_openai_compatible_client_raises_on_server_error():
    import httpx

    def handler(request):
        return httpx.Response(500, json={"error": "down"})

    client = llm_mod.OpenAICompatibleLLM("http://x/v1", "", "m", 5, 100, transport=httpx.MockTransport(handler))
    with pytest.raises(llm_mod.LLMError):
        client.complete([{"role": "user", "content": "hi"}])
