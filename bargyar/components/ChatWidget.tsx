'use client';

import { useEffect, useState } from 'react';
import ChatPanel from './ChatPanel';

type DiagnosisDetail = {
  plantSlug: string;
  disease: string;
  name?: string;
  confidence: number;
};

/** دکمه‌ی شناور گفتگو (گوشه‌ی پایین). بعد از تشخیص عکس، نتیجه را به‌صورت پیش‌نویس در گفتگو می‌گذارد. */
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [plantSlug, setPlantSlug] = useState<string | null>(null);
  const [seed, setSeed] = useState<{ text: string; nonce: number } | null>(null);

  useEffect(() => {
    function onDiagnosis(ev: Event) {
      const d = (ev as CustomEvent<DiagnosisDetail>).detail;
      const pct = Math.round(d.confidence * 100).toLocaleString('fa-IR');
      setPlantSlug(d.plantSlug);
      setSeed({
        text: `برگ را بررسی کردم. نتیجه «${d.disease}» با دقت ${pct}٪ بود. درباره‌ی علائم، علت و کنترلش توضیح بده.`,
        nonce: Date.now(),
      });
      setOpen(true);
    }
    window.addEventListener('bargyar:diagnosis', onDiagnosis);
    return () => window.removeEventListener('bargyar:diagnosis', onDiagnosis);
  }, []);

  return (
    <>
      {/* پنل همیشه mount است تا گفتگو با بستن و باز کردن از بین نرود */}
      <div className={`ba-widget${open ? '' : ' ba-hidden'}`} role="dialog" aria-label="دستیار گفتگو" aria-hidden={!open}>
        <div className="ba-widget-head">
          <span>دستیار برگ‌یار</span>
          <button type="button" onClick={() => setOpen(false)} aria-label="بستن گفتگو">
            ✕
          </button>
        </div>
        <ChatPanel variant="widget" plantSlug={plantSlug} seed={seed} />
      </div>

      <button
        type="button"
        className="ba-fab"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'بستن گفتگو' : 'باز کردن گفتگو با دستیار'}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4V5Z" />
        </svg>
      </button>
    </>
  );
}
