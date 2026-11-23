"""بررسی یک عکس با مدل تشخیص برگ:  python scripts/leaf_check_cli.py مسیر/عکس.jpg"""
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

from app.leaf_check import ensure_leaf  # noqa: E402

if len(sys.argv) != 2:
    sys.exit("استفاده: python scripts/leaf_check_cli.py مسیر/عکس.jpg")
r = ensure_leaf(Path(sys.argv[1]).read_bytes())
print("بررسی خاموش است (LEAF_CHECK=off)" if r is None else f"{'برگ دارد' if r.ok else 'برگ ندارد'} | روش: {r.method} | {r.detail}")
