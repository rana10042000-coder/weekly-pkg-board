import { forwardRef } from "react";
import { Search, X } from "lucide-react";

export const SearchBar = forwardRef<HTMLInputElement, { value: string; onChange: (v: string) => void }>(
  ({ value, onChange }, ref) => {
    return (
      <div className="relative w-full max-w-xs">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-soft)]" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search tasks… (⌘K)"
          className="h-9 w-full rounded-lg border border-[var(--sand-strong)] bg-[var(--surface)] pl-8 pr-8 text-sm text-[var(--ink)] placeholder:text-[var(--ink-soft)] focus:border-[var(--rose)]"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--ink-soft)] hover:bg-[var(--sand)]"
          >
            <X size={13} />
          </button>
        )}
      </div>
    );
  }
);
SearchBar.displayName = "SearchBar";
