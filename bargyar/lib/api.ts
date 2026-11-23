/** خطایی که پیامش برای نمایش به کاربر مناسب است */
export class ApiError extends Error {}

export type Plant = {
  slug: string;
  name: string;
  latin_name: string | null;
  /** آیا فایل مدل این گیاه روی سرور هست؟ */
  available: boolean;
  diseases_count: number;
};

const UNAVAILABLE = 'سرور در دسترس نیست.';

/** آدرس پایه‌ی سرور (بدون /api). اگر کسی /api یا /api/v1 را هم نوشته بود حذف می‌شود. */
function resolveBase(): string {
  let base = (process.env.NEXT_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
  base = base.replace(/\/api(\/v1)?$/, '');
  // صفحه روی https است ولی آدرس http نوشته شده: مرورگر درخواست http را مسدود می‌کند، پس https می‌کنیم
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    base.startsWith('http://') &&
    !/^http:\/\/(localhost|127\.0\.0\.1)/.test(base)
  ) {
    base = base.replace('http://', 'https://');
  }
  return base;
}

function apiUrl(path: string): string {
  return `${resolveBase()}/api/v1${path}`;
}

/** درخواست به API. خطاهای سرور با فرمت {"error": {"code", "message"}} به ApiError تبدیل می‌شوند. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), init);
  } catch {
    throw new ApiError(UNAVAILABLE);
  }

  if (!res.ok) {
    let message = '';
    try {
      const body = await res.json();
      message = body?.error?.message ?? '';
    } catch {
      /* پاسخ JSON نبود؛ معمولاً یعنی بک‌اند خاموش است و وب‌سرور خطا داده */
      if (res.status >= 500 || res.status === 404) throw new ApiError(UNAVAILABLE);
    }
    throw new ApiError(message || 'درخواست انجام نشد. دوباره تلاش کنید.');
  }
  return (await res.json()) as T;
}

/** GET /api/v1/plants، فقط گیاهانی که مدلشان روی سرور هست */
export async function fetchPlants(): Promise<Plant[]> {
  const plants = await request<Plant[]>('/plants');
  return plants.filter((p) => p.available);
}
