import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

/** Small info icon that shows a tooltip bubble on hover/focus. */
export function InfoTip({ text, label = 'More information' }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.preventDefault();
          setOpen((o) => !o);
        }}
        className="rounded-full p-1 text-ink/35 transition-colors hover:text-ink/70"
      >
        <HelpCircle size={14} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-1 w-64 -translate-x-1/2 rounded-xl bg-ink px-3 py-2 text-[12px] leading-relaxed text-white shadow-xl"
        >
          {text}
        </span>
      )}
    </span>
  );
}
