import { useRef, useState, type ReactNode } from "react";
import { ChevronDown, FileDown, FileJson, FileSpreadsheet, FileUp, FileText as FilePdf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ImportExportMenu({
  onExportExcel,
  onExportPdf,
  onExportBackup,
  onImportFile,
}: {
  onExportExcel: () => void;
  onExportPdf: () => void;
  onExportBackup: () => void;
  onImportFile: (file: File) => void;
}) {
  const [open, setOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}>
        <FileDown size={14} /> Import / export <ChevronDown size={12} />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className={cn(
              "absolute right-0 z-20 mt-1.5 w-64 rounded-xl border border-[var(--sand)] bg-[var(--surface)] p-1.5 shadow-lg"
            )}
          >
            <MenuItem
              icon={<FileSpreadsheet size={15} />}
              label="Export week to Excel"
              onClick={() => {
                onExportExcel();
                setOpen(false);
              }}
            />
            <MenuItem
              icon={<FilePdf size={15} />}
              label="Export week to PDF"
              onClick={() => {
                onExportPdf();
                setOpen(false);
              }}
            />
            <MenuItem
              icon={<FileJson size={15} />}
              label="Export full backup (JSON)"
              onClick={() => {
                onExportBackup();
                setOpen(false);
              }}
            />
            <div className="my-1 h-px bg-[var(--sand)]" />
            <MenuItem
              icon={<FileUp size={15} />}
              label="Import file (.json, .csv, .xlsx)"
              onClick={() => {
                fileInputRef.current?.click();
                setOpen(false);
              }}
            />
          </div>
        </>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.csv,.xlsx"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImportFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function MenuItem({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-[var(--ink)] hover:bg-[var(--sand)]"
    >
      {icon}
      {label}
    </button>
  );
}
