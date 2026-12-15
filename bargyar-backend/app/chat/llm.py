"""کلاینت مدل زبانی با رابط OpenAI-compatible (chat/completions).

با این رابط می‌توانید از سرویس‌های خارجی یا مدل محلی (مثل Ollama، vLLM یا یک پروکسی) استفاده کنید؛
فقط LLM_BASE_URL، LLM_API_KEY و LLM_MODEL را تنظیم کنید.
"""
import logging
from typing import Protocol

import httpx

from ..settings import LLM_API_KEY, LLM_BASE_URL, LLM_MAX_TOKENS, LLM_MODEL, LLM_TIMEOUT

log = logging.getLogger("bargyar.chat")


class LLMError(Exception):
    pass


class LLM(Protocol):
    def complete(self, messages: list[dict]) -> str: ...


class OpenAICompatibleLLM:
    def __init__(self, base_url: str, api_key: str, model: str, timeout: float, max_tokens: int, transport=None):
        self.url = base_url.rstrip("/") + "/chat/completions"
        self.api_key = api_key
        self.model = model
        self.timeout = timeout
        self.max_tokens = max_tokens
        self.transport = transport

    def complete(self, messages: list[dict]) -> str:
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": self.max_tokens,
        }
        try:
            with httpx.Client(timeout=self.timeout, transport=self.transport) as client:
                r = client.post(self.url, json=payload, headers=headers)
            r.raise_for_status()
            data = r.json()
            return data["choices"][0]["message"]["content"].strip()
        except (httpx.HTTPError, KeyError, IndexError, ValueError) as e:
            log.error("LLM call failed: %s", e)
            raise LLMError(str(e)) from e


_llm: LLM | None = None


def get_llm() -> LLM:
    global _llm
    if _llm is None:
        if not LLM_BASE_URL or not LLM_MODEL:
            raise LLMError("LLM_BASE_URL or LLM_MODEL is not configured")
        _llm = OpenAICompatibleLLM(LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, LLM_TIMEOUT, LLM_MAX_TOKENS)
    return _llm


def set_llm(llm: LLM | None) -> None:
    """برای تست: جایگزین کردن کلاینت مدل."""
    global _llm
    _llm = llm
