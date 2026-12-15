'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ApiError, fetchPlants, type Plant } from '@/lib/api';
import { sendChat, type ChatMessage, type ChatSafety } from '@/lib/chat';
import PlantSelect from './PlantSelect';

type Shown = ChatMessage & { safety?: ChatSafety };

const GREETING =
  'سلام! من دستیار برگ‌یار هستم. درباره‌ی بیماری‌ها و آفات هشت گیاه پروژه می‌توانم توضیح بدهم. گیاهتان را انتخاب کنید یا سؤالتان را بنویسید.';

type Props = {
  variant: 'page' | 'widget';
  /** اگر والد گیاه را مشخص کند (مثلاً بعد از تشخیص عکس)، انتخاب‌گر پنهان می‌شود */
  plantSlug?: string | null;
  /** متن پیش‌نویس که وقتی تغییر کند داخل کادر پیام قرار می‌گیرد */
  seed?: { text: string; nonce: number } | null;
};

export default function ChatPanel({ variant, plantSlug: parentPlant = null, seed = null }: Props) {
  const [shown, setShown] = useState<Shown[]>([{ role: 'assistant', content: GREETING }]);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plants, setPlants] = useState<Plant[]>([]);
  const [pickedPlant, setPickedPlant] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const plant = parentPlant ?? (pickedPlant || null);

  useEffect(() => {
    if (variant === 'page') {
      fetchPlants().then(setPlants).catch(() => setPlants([]));
    }
  }, [variant]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [shown, loading]);

  useEffect(() => {
    if (seed) setInput(seed.text);
  }, [seed]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMessage = { role: 'user', content };
    const nextHistory = [...history, userMsg];
    setError('');
    setInput('');
    setShown((s) => [...s, userMsg]);
    setHistory(nextHistory);
    setLoading(true);

    try {
      const r = await sendChat(nextHistory, plant);
      const botMsg: ChatMessage = { role: 'assistant', content: r.reply };
      setShown((s) => [...s, { ...botMsg, safety: r.safety }]);
      setHistory((h) => [...h, botMsg]);
    } catch (e) {
      // پیام ناموفق را از تاریخچه برمی‌داریم تا دوباره قابل ارسال باشد
      setHistory(history);
      setInput(content);
      setShown((s) => s.slice(0, -1));
      setError(e instanceof ApiError ? e.message : 'ارسال انجام نشد. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className={variant === 'page' ? 'ba-chat' : 'ba-chat ba-chat--widget'}>
      {variant === 'page' && (
        <div className="ba-chat-head">
          <h1>گفتگو با دستیار</h1>
          {parentPlant == null && (
            <PlantSelect
              value={pickedPlant}
              onChange={setPickedPlant}
              options={[{ value: '', label: 'نامشخص' }, ...plants.map((p) => ({ value: p.slug, label: p.name }))]}
            />
          )}
        </div>
      )}

      <div className="ba-msgs" aria-live="polite">
        {shown.map((m, i) => (
          <div key={i} className={`ba-row ${m.role}`}>
            <div className={`ba-bubble ${m.role}${m.safety === 'emergency' ? ' emergency' : ''}`}>{m.content}</div>
          </div>
        ))}
        {loading && (
          <div className="ba-row assistant">
            <div className="ba-bubble assistant typing" aria-label="در حال پاسخ">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        {error && (
          <p className="ba-error" role="alert">
            {error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form className="ba-input" onSubmit={onSubmit}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="سؤالتان را بنویسید…"
          rows={1}
          maxLength={2000}
          aria-label="پیام شما"
        />
        <button type="submit" disabled={loading || !input.trim()}>
          ارسال
        </button>
      </form>
    </div>
  );
}
