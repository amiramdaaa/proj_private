'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, fetchPlants, type Plant } from '@/lib/api';
import { diagnose, type DiagnosisResult } from '@/lib/diagnose';

const MAX_SIZE = 8 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

const fa = (n: number) => n.toLocaleString('fa-IR');

export default function Detector() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [plant, setPlant] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [plantsStatus, setPlantsStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [plantsError, setPlantsError] = useState('');

  const loadPlants = useCallback(async () => {
    setPlantsStatus('loading');
    try {
      setPlants(await fetchPlants());
      setPlantsStatus('ready');
    } catch (e) {
      setPlantsError(e instanceof ApiError ? e.message : 'فهرست گیاهان بارگذاری نشد.');
      setPlantsStatus('error');
    }
  }, []);

  useEffect(() => {
    loadPlants();
  }, [loadPlants]);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  function pick(f?: File | null) {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setError('فرمت فایل پشتیبانی نمی‌شود. یک عکس JPG، PNG یا WebP انتخاب کنید.');
      return;
    }
    if (f.size > MAX_SIZE) {
      setError('حجم عکس بیشتر از ۸ مگابایت است. عکس کوچک‌تری انتخاب کنید.');
      return;
    }
    setError('');
    setFile(f);
  }

  async function submit() {
    if (!file || !plant) return;
    setError('');
    setLoading(true);
    try {
      const res = await diagnose({ image: file, plantSlug: plant });
      setResult(res);
      window.dispatchEvent(
        new CustomEvent('bargyar:diagnosis', {
          detail: { plantSlug: plant, disease: res.disease, name: res.name, confidence: res.confidence },
        }),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'بررسی انجام نشد. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPlant('');
    setResult(null);
    setError('');
  }

  const plantName = plants.find((p) => p.slug === plant)?.name;

  /** چاپ فقط گزارش نتیجه؛ کاربر در پنجره‌ی چاپ «Save as PDF» را می‌زند. */
  function savePdf(title: string) {
    const prev = document.title;
    document.title = title; // نام پیش‌فرض فایل PDF
    const restore = () => {
      document.title = prev;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  }

  if (result) {
    const pct = Math.round(result.confidence * 100);
    const alts = (result.alternatives ?? []).filter((a) => a.confidence >= 0.05);
    const t = result.treatment;
    const reportDate = new Date().toLocaleDateString('fa-IR');
    return (
      <section id="detector" className="sheet report" aria-labelledby="result-title">
        <div className="print-only report-head">
          <strong>گزارش تشخیص بیماری گیاه | برگ‌یار</strong>
          <span>تاریخ: {reportDate}</span>
        </div>
        <div className="result" ref={resultRef} tabIndex={-1}>
          <div className="result-photo">
            {preview && <img src={preview} alt={`عکس برگ ${plantName ?? ''} که بارگذاری کردید`} />}
          </div>
          <div className="result-body" aria-live="polite">
            <p className="muted">نتیجه برای {plantName}</p>
            <h2 id="result-title">{result.disease}</h2>
            {result.name && result.name !== result.disease && (
              <p className="muted en-name" dir="ltr" lang="en">
                {result.name}
              </p>
            )}
            <p className="badges">
              <span className="conf">
                دقت تشخیص: <strong>{fa(pct)}٪</strong>
              </span>
            </p>
            <div className="meter" role="img" aria-label={`دقت تشخیص ${fa(pct)} درصد`}>
              <span style={{ inlineSize: `${pct}%` }} />
            </div>
            {pct < 60 && (
              <p className="note">
                دقت این نتیجه پایین است. عکس واضح‌تری از یک برگ بیمار در نور طبیعی بگیرید و دوباره امتحان کنید.
              </p>
            )}
            {pct < 85 && alts.length > 0 && (
              <p className="muted">
                احتمال‌های دیگر:{' '}
                {alts.map((a) => `${a.disease} (${fa(Math.round(a.confidence * 100))}٪)`).join('، ')}
              </p>
            )}
            <p>{result.description}</p>

            {result.healthy ? (
              <p className="treat-empty">برگ سالم به نظر می‌رسد و نیازی به درمان نیست. پایش منظم گیاه را ادامه دهید.</p>
            ) : t ? (
              <>
                {t.cause && (
                  <section className="treatment cause" aria-labelledby="cause-title">
                    <h3 id="cause-title">دلیل رخداد بیماری</h3>
                    <p className="treat-cause">{t.cause}</p>
                    {t.category && <p className="muted treat-cat">نوع: {t.category}</p>}
                  </section>
                )}
                <section className="treatment" aria-labelledby="treat-title">
                  <h3 id="treat-title">روش‌های درمان و کنترل</h3>
                  <ol className="treat-steps">
                    {t.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                  {t.verification !== 'verified' && (
                    <p className="note">
                      بخشی از این اطلاعات هنوز کاملاً تأیید نشده است.
                      {t.note ? ` ${t.note}` : ''}
                    </p>
                  )}
                  <p className="note">
                    در استفاده از سموم و داروها، برچسب محصول و دوز توصیه‌شده را رعایت کنید و برای انتخاب سم و زمان
                    مصرف با گیاه‌پزشک یا کارشناس کشاورزی مشورت کنید.
                  </p>
                </section>
              </>
            ) : (
              <p className="treat-empty">
                برای این مورد هنوز راهکار درمانی ثبت نشده است. با کارشناس کشاورزی مشورت کنید یا از «دستیار سلامت
                گیاه» بپرسید.
              </p>
            )}

            <div className="result-actions no-print">
              <button
                type="button"
                className="btn"
                onClick={() => savePdf(`گزارش تشخیص - ${plantName ?? ''} - ${result.disease}`)}
              >
                ذخیره‌ی گزارش (PDF)
              </button>
              <button type="button" className="btn ghost" onClick={reset}>
                بررسی برگ دیگر
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="detector" className="sheet" aria-label="ابزار تشخیص بیماری">
      <div className="step">
        <h2 className="step-title">
          <span className="step-no" aria-hidden="true">۱</span> عکس برگ را بارگذاری کنید
        </h2>

        {preview ? (
          <div className="preview">
            <img src={preview} alt="پیش‌نمایش عکس برگ انتخاب‌شده" />
            <button type="button" className="btn ghost" onClick={() => setFile(null)}>
              تغییر عکس
            </button>
          </div>
        ) : (
          <label
            className={`drop${dragging ? ' is-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 16V4m0 0 4 4m-4-4L8 8M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            <strong>عکس را اینجا رها کنید یا برای انتخاب کلیک کنید</strong>
            <span className="muted">JPG، PNG یا WebP، حداکثر ۸ مگابایت</span>
          </label>
        )}
      </div>

      <fieldset className={`step${file ? '' : ' is-locked'}`}>
        <legend className="step-title">
          <span className="step-no" aria-hidden="true">۲</span> نام گیاه را انتخاب کنید
        </legend>
        {plantsStatus === 'loading' && <p className="muted">در حال بارگذاری فهرست گیاهان…</p>}
        {plantsStatus === 'error' && (
          <p role="alert" className="error">
            {plantsError}{' '}
            <button type="button" className="btn ghost small" onClick={loadPlants}>
              تلاش دوباره
            </button>
          </p>
        )}
        {plantsStatus === 'ready' && plants.length === 0 && (
          <p className="muted">هنوز مدلی روی سرور قرار نگرفته است.</p>
        )}
        {plantsStatus === 'ready' && plants.length > 0 && (
          <div className="plant-grid">
            {plants.map((p) => (
              <label key={p.slug} className="plant-opt">
                <input
                  type="radio"
                  name="plant"
                  value={p.slug}
                  checked={plant === p.slug}
                  disabled={!file}
                  onChange={() => setPlant(p.slug)}
                  className="sr-only"
                />
                <span>
                  <strong>{p.name}</strong>
                  {p.latin_name && (
                    <small lang="en" dir="ltr">
                      {p.latin_name}
                    </small>
                  )}
                </span>
              </label>
            ))}
          </div>
        )}
        {!file && <p className="muted">ابتدا عکس را بارگذاری کنید.</p>}
      </fieldset>

      <div className="step actions">
        <h2 className="step-title">
          <span className="step-no" aria-hidden="true">۳</span> نتیجه را دریافت کنید
        </h2>
        <button type="button" className="btn" disabled={!file || !plant || loading} onClick={submit}>
          {loading ? 'در حال بررسی برگ…' : 'تشخیص بیماری'}
        </button>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
