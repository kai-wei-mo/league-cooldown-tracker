import { useEffect, useMemo, useRef, useState } from "react";

export interface PickerOption {
  id: string;
  label: string;
  imageSrc?: string;
}

interface SearchablePickerProps {
  open: boolean;
  onClose: () => void;
  options: PickerOption[];
  onSelect: (id: string) => void;
  title: string;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function SearchablePicker({
  open,
  onClose,
  options,
  onSelect,
  title,
  anchorRef,
}: SearchablePickerProps) {
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div className="picker-overlay" ref={panelRef}>
      <div className="picker-panel">
        <div className="picker-header">{title}</div>
        <input
          ref={inputRef}
          className="picker-search"
          type="search"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ul className="picker-list" role="listbox">
          {filtered.length === 0 ? (
            <li className="picker-empty">No matches</li>
          ) : (
            filtered.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  className="picker-item"
                  onClick={() => {
                    onSelect(option.id);
                    onClose();
                  }}
                >
                  {option.imageSrc ? (
                    <img src={option.imageSrc} alt="" className="picker-item-img" />
                  ) : null}
                  <span>{option.label}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
