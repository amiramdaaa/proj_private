import logging

from fastapi import APIRouter, File, UploadFile

from ..errors import ApiError
from ..leaf_check import LeafModelUnavailable, ensure_leaf
from ..predict import build_diagnosis, describe_class, prepare_image, probabilities
from ..registry import get_config, get_model, model_path
from ..schemas import Diagnosis, Disease, ErrorResponse, Plant, PlantDetail
from ..settings import ALLOWED_TYPES, MAX_UPLOAD_BYTES
from ..treatment import get_treatment

log = logging.getLogger("bargyar")
router = APIRouter(prefix="/plants", tags=["plants"])

NOT_FOUND = {404: {"model": ErrorResponse, "description": "گیاه پیدا نشد"}}


def _plant_cfg(slug: str) -> dict:
    cfg = get_config().get(slug)
    if cfg is None:
        raise ApiError(404, "plant_not_found", f"گیاه «{slug}» پیدا نشد.")
    return cfg


def _diseases(cfg: dict) -> list[dict]:
    return [describe_class(c, i) for i, c in enumerate(cfg.get("classes", []))]


def _summary(slug: str, cfg: dict) -> dict:
    return {
        "slug": slug,
        "name": cfg.get("name", slug),
        "latin_name": cfg.get("latin"),
        "available": model_path(cfg).exists(),
        "diseases_count": sum(1 for d in _diseases(cfg) if not d["healthy"]),
    }


@router.get("", response_model=list[Plant], summary="فهرست گیاهان")
def list_plants():
    return [_summary(slug, cfg) for slug, cfg in get_config().items()]


@router.get("/{slug}", response_model=PlantDetail, responses=NOT_FOUND, summary="مشخصات یک گیاه")
def get_plant(slug: str):
    cfg = _plant_cfg(slug)
    return {**_summary(slug, cfg), "diseases": _diseases(cfg)}


@router.get(
    "/{slug}/diseases",
    response_model=list[Disease],
    responses=NOT_FOUND,
    summary="بیماری‌هایی که مدل این گیاه می‌شناسد",
)
def list_diseases(slug: str):
    return _diseases(_plant_cfg(slug))


@router.post(
    "/{slug}/diagnoses",
    response_model=Diagnosis,
    summary="تشخیص بیماری از روی عکس برگ",
    description=(
        "یک عکس برگ (multipart/form-data، فیلد `image`) را برای گیاه `slug` بررسی می‌کند. "
        "عکس و نتیجه روی سرور ذخیره نمی‌شود."
    ),
    responses={
        **NOT_FOUND,
        413: {"model": ErrorResponse, "description": "حجم عکس زیاد است"},
        415: {"model": ErrorResponse, "description": "فرمت عکس پشتیبانی نمی‌شود"},
        422: {"model": ErrorResponse, "description": "عکس قابل خواندن نیست، یا در آن برگی دیده نشد (کد no_leaf_detected)"},
        503: {"model": ErrorResponse, "description": "مدل این گیاه (یا مدل تشخیص برگ در حالت LEAF_CHECK=model) روی سرور نیست"},
    },
)
def create_diagnosis(slug: str, image: UploadFile = File(..., description="عکس برگ (JPG, PNG, WebP)")):
    cfg = _plant_cfg(slug)

    if image.content_type not in ALLOWED_TYPES:
        raise ApiError(415, "unsupported_media_type", "فقط JPG، PNG و WebP پذیرفته می‌شود.")
    data = image.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise ApiError(413, "payload_too_large", "حجم عکس بیشتر از ۸ مگابایت است.")

    # قبل از هر کاری بررسی می‌کنیم در عکس برگ هست؛ اگر نبود همین‌جا متوقف می‌شود و مدل اجرا نمی‌شود.
    try:
        leaf = ensure_leaf(data)
    except LeafModelUnavailable as e:
        log.error("leaf model unavailable: %s", e)
        raise ApiError(503, "leaf_model_unavailable", "مدل تشخیص برگ روی سرور آماده نیست.")
    except Exception:
        raise ApiError(422, "invalid_image", "عکس قابل خواندن نیست.")
    if leaf is not None:
        log.info("[%s] leaf check (%s): %s -> ok=%s", slug, leaf.method, leaf.detail, leaf.ok)
        if not leaf.ok:
            raise ApiError(
                422, "no_leaf_detected",
                "در تصویر برگ مشاهده نشد",
            )

    try:
        model = get_model(slug, cfg)
    except FileNotFoundError:
        log.error("model file missing for %s", slug)
        raise ApiError(503, "model_unavailable", f"مدل گیاه «{cfg.get('name', slug)}» روی سرور نیست.")
    except Exception as e:
        log.exception("model load failed for %s", slug)
        raise ApiError(
            500, "model_load_failed",
            f"بارگذاری مدل «{cfg.get('name', slug)}» ناموفق بود: {type(e).__name__}: {str(e)[:600]}",
        )

    preprocess = cfg.get("preprocess", "rescale")
    try:
        x = prepare_image(data, model, preprocess)
    except Exception:
        raise ApiError(422, "invalid_image", "عکس قابل خواندن نیست.")

    probs = probabilities(model, x)
    classes = cfg.get("classes", [])
    if len(classes) != len(probs):
        log.warning("[%s] مدل %d خروجی دارد ولی %d کلاس تعریف شده است.", slug, len(probs), len(classes))

    disease, confidence, alternatives = build_diagnosis(probs, classes)
    log.info(
        "[%s] preprocess=%s -> %s %.1f%% | بعدی‌ها: %s",
        slug, preprocess, disease["name"], confidence * 100,
        ", ".join(f"{a['label']} {a['confidence'] * 100:.0f}%" for a in alternatives),
    )
    entry = classes[disease["index"]] if disease["index"] < len(classes) else None
    raw_name = entry if isinstance(entry, str) else (entry or {}).get("name", "")
    treatment = get_treatment(slug, raw_name)
    return {
        "plant": slug,
        "disease": disease,
        "confidence": confidence,
        "alternatives": alternatives,
        "treatment": treatment,
    }
