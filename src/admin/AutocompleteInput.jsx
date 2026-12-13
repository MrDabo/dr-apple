import { useEffect, useRef, useState } from 'react';

/**
 * Text input with an autocomplete dropdown of existing options.
 * Lets admins pick an existing entry or type a new one (pressing
 * Enter accepts the typed text). case-insensitive matching.
 */
export function AutocompleteInput({
  value,
  onChange,
  options,
  placeholder,
  formatOption,
  inputClassName = 'form-input',
}) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const fmt = formatOption ?? ((o) => String(o));

  const matches = options.filter((o) => {
    const v = value.trim().toLowerCase();
    if (!v) return true;
    return fmt(o).toLowerCase().includes(v);
  });

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const pick = (option) => {
    onChange(fmt(option));
    setOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!open || matches.length === 0) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlight((h) => Math.min(h + 1, matches.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlight((h) => Math.max(h - 1, 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            pick(matches[highlight]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        placeholder={placeholder}
        className={inputClassName}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && matches.length > 0}
        aria-autocomplete="list"
      />
      {open && matches.length > 0 && (
        <ul
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-black/5 bg-white py-1 shadow-xl"
          role="listbox"
        >
          {matches.map((o, i) => (
            <li key={fmt(o)}>
              <button
                type="button"
                onMouseEnter={() => setHighlight(i)}
                onClick={() => pick(o)}
                className={`w-full px-3 py-1.5 text-left text-[13px] ${
                  i === highlight ? 'bg-accent-50 text-accent-600' : 'text-ink'
                }`}
                role="option"
                aria-selected={i === highlight}
              >
                {fmt(o)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
