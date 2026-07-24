import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function NotesSection({ notes, onChange }: { notes: string; onChange: (v: string) => void }) {
  return (
    <Card className="p-4">
      <h3 className="mb-2 font-display text-base font-semibold text-[var(--ink)]">Notes / parking lot</h3>
      <Textarea
        value={notes}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Jot down anything worth remembering for this week…"
        rows={4}
      />
    </Card>
  );
}
