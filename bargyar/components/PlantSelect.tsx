'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export type PlantOption = { value: string; label: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: PlantOption[];
  label?: string;
};

const CHEVRON = 'M6 9l6 6 6-6';

/** منوی کشویی سبز و شیک برای انتخاب گیاه (جایگزین select مرورگر). */
export default function PlantSelect({ value, onChange, options, label = 'گیاه' }: Props) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    function onDocDown(e: MouseEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function pick(v: string) {
    onChange(v);
    setOpen(false);
  }

  function onOptKey(e: KeyboardEvent<HTMLLIElement>, v: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(v);
    }
  }

  return (
    <div className="ba-select" ref={wrap}>
      <span className="ba-select-label" id="ba-plant-label">
        {label}:
      </span>
      <button
        type="button"
        className="ba-select-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="ba-plant-label ba-plant-value"
        onClick={() => setOpen((o) => !o)}
      >
        <span id="ba-plant-value">{current.label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={open ? 'ba-chev is-open' : 'ba-chev'}>
          <path d={CHEVRON} />
        </svg>
      </button>
      {open && (
        <ul className="ba-select-menu" role="listbox" aria-labelledby="ba-plant-label">
          {options.map((o) => (
            <li
              key={o.value || 'none'}
              role="option"
              aria-selected={o.value === value}
              tabIndex={0}
              className={`ba-select-opt${o.value === value ? ' is-on' : ''}`}
              onClick={() => pick(o.value)}
              onKeyDown={(e) => onOptKey(e, o.value)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
