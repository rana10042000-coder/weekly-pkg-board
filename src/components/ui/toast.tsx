import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastMessage {
  id: string;
  kind: "success" | "error";
  text: string;
}

export function Toast({ message, onDismiss }: { message: ToastMessage; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3.5 py-3 shadow-lg",
        message.kind === "success"
          ? "border-[var(--moss)]/30 bg-[var(--surface)]"
          : "border-[var(--danger)]/30 bg-[var(--surface)]"
      )}
    >
      {message.kind === "success" ? (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--moss)]" />
      ) : (
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-[var(--danger)]" />
      )}
      <p className="text-sm text-[var(--ink)]">{message.text}</p>
      <button onClick={onDismiss} className="ml-1 shrink-0 text-[var(--ink-soft)] hover:text-[var(--ink)]" aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  );
}
