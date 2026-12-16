import { request } from './api';

export { ApiError } from './api';

export type Severity = 'none' | 'low' | 'medium' | 'high';

export type Treatment = {
  /** نوع بیماری یا آفت */
  category: string;
  cause: string;
  /** راهکارهای درمان و کنترل، هر مورد یک خط */
  steps: string[];
  /** verified | partially_verified | unverified | not_checked */
  verification: string;
  note: string;
};

export type DiagnosisResult = {
  disease: string;
  /** نام اصلی کلاس در مدل (انگلیسی) */
  name?: string;
  healthy: boolean;
  /** عدد بین ۰ تا ۱ */
  confidence: number;
  severity: Severity;
  description: string;
  /** گزینه‌های بعدی مدل (اختیاری) */
  alternatives?: { disease: string; confidence: number }[];
  /** راهکار درمان؛ برای برگ سالم یا بیماری بدون راهکار ثبت‌شده null است */
  treatment?: Treatment | null;
};

type DiagnosisResponse = {
  plant: string;
  disease: {
    index: number;
    name: string;
    label: string;
    healthy: boolean;
    severity: Severity;
    description: string;
  };
  confidence: number;
  alternatives: { index: number; name: string; label: string; confidence: number }[];
  treatment?: Treatment | null;
};

/**
 * POST /api/v1/plants/{slug}/diagnoses
 * بدنه: multipart/form-data با فیلد image
 */
export async function diagnose({ image, plantSlug }: { image: File; plantSlug: string }): Promise<DiagnosisResult> {
  const body = new FormData();
  body.append('image', image);

  const r = await request<DiagnosisResponse>(`/plants/${encodeURIComponent(plantSlug)}/diagnoses`, {
    method: 'POST',
    body,
  });

  return {
    disease: r.disease.label,
    name: r.disease.name,
    healthy: r.disease.healthy,
    confidence: r.confidence,
    severity: r.disease.severity,
    description: r.disease.description,
    alternatives: r.alternatives.map((a) => ({ disease: a.label, confidence: a.confidence })),
    treatment: r.treatment ?? null,
  };
}
