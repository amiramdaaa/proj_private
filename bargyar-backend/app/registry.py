"""بارگذاری تنبل (lazy) مدل‌ها و نگه‌داشتن چند مدل آخر در حافظه."""
import json
import logging
import os
import threading
from collections import OrderedDict
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = Path(os.getenv("MODELS_DIR", BASE_DIR / "models"))
log = logging.getLogger(__name__)
CONFIG_PATH = Path(os.getenv("MODELS_CONFIG", BASE_DIR / "data" / "models.json"))
# هر مدل VGG16 صدها مگابایت رم می‌گیرد؛ فقط این تعداد مدل هم‌زمان در حافظه می‌ماند.
MAX_LOADED = int(os.getenv("MAX_LOADED_MODELS", "2"))

_cache: "OrderedDict[str, object]" = OrderedDict()
_lock = threading.Lock()


def get_config() -> dict:
    """فایل تنظیمات هر بار خوانده می‌شود تا بعد از ویرایش نیازی به ری‌استارت نباشد."""
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def model_path(cfg: dict) -> Path:
    return MODELS_DIR / cfg["file"]


def _fix_single_io(node):
    """مدل‌های ذخیره‌شده با Keras 2 ورودی/خروجی تکی را به‌شکل [[name,0,0]] می‌نویسند؛
    Keras 3 آن را «لیست» می‌گیرد و خطای 'list object has no attribute shape' می‌دهد.
    اینجا [[name,0,0]] را به [name,0,0] تبدیل می‌کنیم."""
    if isinstance(node, dict):
        for key in ("input_layers", "output_layers"):
            v = node.get(key)
            if isinstance(v, list) and len(v) == 1 and isinstance(v[0], list) \
                    and len(v[0]) >= 3 and isinstance(v[0][0], str):
                node[key] = v[0]
        for v in node.values():
            _fix_single_io(v)
    elif isinstance(node, list):
        for v in node:
            _fix_single_io(v)


def _load_with_config_fix(path: Path, keras):
    """بارگذاری مدل .keras قدیمی بعد از اصلاح config داخل فایل (روی یک کپی موقت)."""
    import tempfile
    import zipfile

    tmp = Path(tempfile.gettempdir()) / f"fixed_{path.name}"
    with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_STORED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == "config.json":
                cfg = json.loads(data.decode("utf-8"))
                _fix_single_io(cfg)
                data = json.dumps(cfg).encode("utf-8")
            zout.writestr(item, data)
    return keras.models.load_model(tmp, compile=False)


def get_model(plant: str, cfg: dict):
    with _lock:
        if plant in _cache:
            _cache.move_to_end(plant)
            return _cache[plant]

        path = model_path(cfg)
        if not path.exists():
            raise FileNotFoundError(str(path))

        from tensorflow import keras  # import سنگین است؛ فقط هنگام نیاز

        try:
            model = keras.models.load_model(path, compile=False)  # .keras و .h5
        except Exception as first_error:
            # معمولاً مدل با نسخه‌ی قدیمی‌تر Keras ذخیره شده؛ یک بار با اصلاح config امتحان می‌کنیم.
            if path.suffix != ".keras":
                raise
            try:
                model = _load_with_config_fix(path, keras)
            except Exception:
                raise first_error
        _cache[plant] = model
        while len(_cache) > MAX_LOADED:
            _cache.popitem(last=False)
        return model


def loaded_plants() -> list:
    return list(_cache.keys())
