# برگ‌یار، بک‌اند (FastAPI + Keras)

برای هر گیاه یک مدل `.keras` دارید. این بک‌اند عکس را از سایت می‌گیرد، مدل همان گیاه را بارگذاری می‌کند و نتیجه را برمی‌گرداند.

## ساختار
```
backend/
  app/            کد سرور
  data/models.json   ثبت مدل‌ها (هر گیاه یک مدخل: نام، فایل مدل، preprocess و کلاس‌ها) + نام کلاس‌ها و توضیح بیماری‌ها
  models/         فایل‌های .keras را اینجا بگذارید
  scripts/        inspect_models.py و predict_cli.py برای بررسی و تست
```


## مستندات API (RESTful)
همه‌ی آدرس‌ها زیر `/api/v1` هستند و پاسخ‌ها JSON‌اند. مستندات تعاملی کامل در `/docs` (Swagger) و `/openapi.json` است.

| متد | آدرس | توضیح |
|---|---|---|
| GET | `/api/v1/health` | وضعیت سرور |
| GET | `/api/v1/plants` | فهرست گیاهان (`available` یعنی فایل مدل روی سرور هست) |
| GET | `/api/v1/plants/{slug}` | مشخصات یک گیاه و بیماری‌هایش |
| GET | `/api/v1/plants/{slug}/diseases` | بیماری‌هایی که مدل آن گیاه می‌شناسد |
| POST | `/api/v1/plants/{slug}/diagnoses` | تشخیص بیماری از عکس (`multipart/form-data`، فیلد `image`) |

نمونه‌ی درخواست:
```bash
curl -X POST http://localhost:8000/api/v1/plants/potato/diagnoses -F "image=@leaf.jpg"
```
نمونه‌ی پاسخ (`200 OK`):
```json
{
  "plant": "potato",
  "disease": {
    "index": 2, "name": "Late Blight", "label": "بلایت دیررس",
    "healthy": false, "severity": "high", "description": "..."
  },
  "confidence": 0.93,
  "alternatives": [{ "index": 0, "name": "Early Blight", "label": "بلایت زودرس", "confidence": 0.05 }]
}
```
عکس و نتیجه روی سرور ذخیره نمی‌شود.

**کدهای وضعیت و خطاها:** خطاها همیشه این شکل را دارند: `{"error": {"code": "...", "message": "..."}}`

| وضعیت | code | علت |
|---|---|---|
| 404 | `plant_not_found` / `not_found` | گیاه یا آدرس وجود ندارد |
| 405 | `method_not_allowed` | متد مجاز نیست |
| 413 | `payload_too_large` | عکس بزرگ‌تر از ۸ مگابایت |
| 415 | `unsupported_media_type` | فرمت غیر از JPG، PNG، WebP |
| 422 | `invalid_image` / `validation_error` | عکس خراب است یا فیلد `image` نیامده |
| 503 | `model_unavailable` | فایل مدل آن گیاه روی سرور نیست |

**تنظیمات (متغیرهای محیطی):** `ALLOWED_ORIGINS` (دامنه‌های مجاز CORS، پیش‌فرض `http://localhost:3000`)، `MAX_UPLOAD_MB` (پیش‌فرض ۸)، `MAX_LOADED_MODELS` (پیش‌فرض ۲)، `MODELS_DIR`، `MODELS_CONFIG`.

## ساختار کد
```
app/
  main.py            ساخت برنامه، CORS، ثبت routerها
  routers/plants.py  endpointهای گیاهان و تشخیص
  routers/health.py  وضعیت سرور
  schemas.py         ساختار پاسخ‌ها (Pydantic)
  errors.py          فرمت یکسان خطا
  registry.py        بارگذاری مدل‌ها و کش
  predict.py         پیش‌پردازش عکس و پیش‌بینی
  settings.py        تنظیمات
```

## راه‌اندازی روی لپ‌تاپ (Windows)
۱. پایتون ۳.۱۰ تا ۳.۱۲ نصب باشد (`python --version`).

۲. داخل پوشه‌ی بک‌اند:
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```
(در macOS/Linux به‌جای خط دوم: `source .venv/bin/activate`)

۳. فایل‌های `.keras` را در پوشه‌ی `models/` کپی کنید (نام فایل‌ها همان‌هایی است که در `data/models.json` نوشته شده).

۴. مشخصات مدل‌ها را ببینید:
```bash
python scripts/inspect_models.py
```
برای هر مدل، اندازه‌ی ورودی و **تعداد کلاس‌ها** چاپ می‌شود.

۵. در `data/models.json` برای هر گیاه `classes` را پر کنید (توضیح پایین‌تر).

۶. اجرا:
```bash
uvicorn app.main:app --reload --port 8000
```
آدرس `http://localhost:8000/docs` را باز کنید (مستندات تعاملی). می‌توانید `POST /api/v1/plants/{slug}/diagnoses` را همان‌جا با یک عکس امتحان کنید. آدرس `http://localhost:8000/api/v1/plants` هم نشان می‌دهد کدام مدل‌ها پیدا شده‌اند (`available: true`).

۷. اتصال به سایت: در پروژه‌ی Next.js داخل `.env.local` بنویسید `NEXT_PUBLIC_API_URL=http://localhost:8000` و سرور سایت را دوباره اجرا کنید.

## پر کردن classes (مهم‌ترین مرحله)
مدل فقط شماره‌ی کلاس را برمی‌گرداند. ترتیب نام‌ها باید **دقیقاً همان ترتیب آموزش** باشد. اگر با `flow_from_directory` یا `image_dataset_from_directory` آموزش داده‌اید، ترتیب همان ترتیب الفبایی نام پوشه‌هاست. در نوت‌بوک آموزش می‌توانید با `train_generator.class_indices` یا `train_ds.class_names` ببینید.

هر کلاس می‌تواند ساده یا کامل باشد:
```json
"potato": {
  "file": "potato_model.keras",
  "preprocess": "rescale",
  "classes": [
    "Healthy",
    {
      "name": "Early_Blight",
      "label_fa": "بلایت زودرس",
      "severity": "medium",
      "description": "لکه‌های قهوه‌ای با حلقه‌های هم‌مرکز روی برگ..."
    }
  ]
}
```
- اگر فقط نام (رشته) بنویسید، همان نام نمایش داده می‌شود. کلاسی که `healthy` یا `سالم` در نامش باشد سالم حساب می‌شود (یا خودتان `"healthy": true` بگذارید).
- `severity` یکی از `none`، `low`، `medium`، `high` است.
- اگر تعداد `classes` با تعداد خروجی مدل برابر نباشد، در ترمینال هشدار می‌دهد.

## preprocess (باید مثل آموزش باشد)
بسته به معماری مدل یکی را بنویسید:
- `rescale`: تقسیم بر ۲۵۵ (آموزش با `rescale=1./255` یا لایه‌ی `Rescaling` بیرون از مدل)
- `minus1to1`: عدد ۱- تا ۱ ← InceptionV3، Xception، MobileNetV2
- `vgg16`: VGG16
- `resnet50`: ResNet50/101/152
- `densenet`: DenseNet
- `none`: EfficientNet، یا هر مدلی که پیش‌پردازش داخل خودش دارد

اگر نتیجه‌ها غیرمنطقی بود (مثلاً همیشه یک کلاس)، اول همین گزینه را عوض کنید. با دستور زیر بدون سایت تست کنید:
```bash
python scripts/predict_cli.py potato مسیر/عکس.jpg
```

## بررسی دقت و ترتیب کلاس‌ها با عکس واقعی (calibrate)
اگر مطمئن نیستید ترتیب `classes` یا `preprocess` درست است، با چند عکس واقعی آن را آزمایش کنید:

۱. یک پوشه بسازید که هر زیرپوشه‌اش یک بیماری باشد (نام پوشه = نام بیماری) و در هر کدام ۲۰ تا ۵۰ عکس بگذارید. بهتر است عکس‌ها از بخش Testing/Validation دیتاست باشند.
```
test_potato/
  Early_Blight/
  Healthy/
  Late_Blight/
```
۲. اجرا:
```bash
python scripts/calibrate.py tomato مسیر\test_tomato
```
اسکریپت سه حالت `preprocess` را امتحان می‌کند، بهترین را پیشنهاد می‌دهد، نشان می‌دهد هر پوشه به کدام شماره‌ی خروجی خورده و با `models.json` مقایسه می‌کند. اگر کنار شماره‌ای ✗ دیدید، ترتیب `classes` با ترتیب واقعی مدل فرق دارد و ترتیب پیشنهادی را در `models.json` جایگزین کنید.

**دقت تشخیص** در نهایت به خود مدل بستگی دارد. این مرحله فقط مطمئن می‌شود نام بیماری درست به خروجی مدل وصل شده و پیش‌پردازش درست است. اگر امتیاز calibrate پایین بود، مشکل از مدل (یا عکس‌های تست) است، نه از سایت.

## اگر مدل برای همه‌ی عکس‌ها یک جواب می‌دهد
معمولاً علتش `preprocess` اشتباه است. با چند عکس از بیماری‌های مختلف این را اجرا کنید:
```bash
python scripts/debug_image.py potato عکس1.jpg عکس2.jpg عکس3.jpg
```
برای هر سه حالت، احتمال کلاس‌ها چاپ می‌شود. حالتی که برای عکس‌های مختلف جواب‌های مختلف می‌دهد را در `models.json` بگذارید. همچنین هر درخواست سایت در پنجره‌ی بک‌اند لاگ می‌شود (گیاه، نوع پیش‌پردازش و نتیجه).

## افزودن گیاه یا مدل جدید
۱. فایل `.keras` را در `models/` بگذارید.
۲. یک خط به `data/models.json` اضافه کنید (فایل را بدون ری‌استارت دوباره می‌خواند).
۳. کار دیگری لازم نیست: سایت فهرست گیاهان را از `GET /api/v1/plants` می‌گیرد و گیاه جدید خودکار در مرحله‌ی «نام گیاه را انتخاب کنید» ظاهر می‌شود. (در `models.json` فیلدهای `name` و `latin` گیاه را هم بنویسید.)

## نکات
- **حافظه:** هر مدل VGG16 چند صد مگابایت رم می‌گیرد. مدل‌ها فقط در اولین درخواست هر گیاه بارگذاری می‌شوند (اولین درخواست چند ثانیه کندتر است) و حداکثر `MAX_LOADED_MODELS` مدل (پیش‌فرض ۲) در حافظه می‌ماند. روی سرور با رم زیاد می‌توانید عددش را بالا ببرید.
- **نسخه‌ی TensorFlow:** با همان نسخه‌ای که مدل را ذخیره کرده‌اید (یا جدیدتر) نصب کنید. در صورت خطای بارگذاری، نسخه‌ی خود را با `pip show tensorflow` ببینید.
- **CORS:** دامنه‌های مجاز با متغیر `ALLOWED_ORIGINS` تعیین می‌شوند (پیش‌فرض `http://localhost:3000`). روی سرور واقعی دامنه‌ی سایت را بنویسید، مثلاً `ALLOWED_ORIGINS=https://your-domain.com`.
- پاسخ API علاوه بر فیلدهای مورد نیاز سایت، `alternatives` (دو گزینه‌ی بعدی) هم دارد.


## فرمت‌های مدل
فایل‌های `.keras` و `.h5` هر دو با Keras بارگذاری می‌شوند. نام فایل باید با فیلد `file` در `models.json` یکی باشد و پسوند را برای تغییر فرمت عوض نکنید.

## بررسی وجود برگ در عکس
قبل از تشخیص بیماری، عکس با مدل YOLOv8 تشخیص برگ (کلاس `leaf`) بررسی می‌شود. اگر برگی پیدا نشود، سرور بدون اجرای مدل بیماری خطای ۴۲۲ با کد `no_leaf_detected` و پیام «در تصویر برگ مشاهده نشد» می‌دهد. فرانت‌اند این پیام را زیر عکس نشان می‌دهد.

**راه‌اندازی:** فایل `best.pt` نوت‌بوک آموزش (`runs/detect/train/weights/best.pt`) را با نام **`leaf_detector.pt`** در پوشه‌ی `models/` بگذارید.

متغیرهای محیطی:
- `LEAF_CHECK=auto|model|color|off`: پیش‌فرض `auto` است، یعنی مدل YOLO و اگر فایلش نبود بررسی ساده‌ی رنگ. `model` فقط مدل را قبول می‌کند (اگر نبود خطای ۵۰۳ `leaf_model_unavailable`).
- `LEAF_MODEL_FILE=leaf_detector.pt`: نام فایل مدل در `models/`.
- `LEAF_MIN_CONF=0.25`: حداقل اطمینان تشخیص برگ. اگر برگ‌های درست رد می‌شوند کمتر، اگر عکس‌های بی‌ربط می‌گذرد بیشتر کنید.
- `LEAF_MIN_GREEN=0.10`: فقط برای حالت جایگزین رنگ.

اندازه‌ی ورودی (`imgsz`) را خود مدل از زمان آموزش دارد و نیازی به تنظیم نیست.
