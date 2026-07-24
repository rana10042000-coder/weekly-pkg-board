import type { WeekData } from "@/types";
import { DAY_KEYS, DAY_LABELS } from "@/types";
import { computeWeekStats } from "@/lib/stats";
import { weekRangeLabel } from "@/lib/dates";
import { downloadBlob } from "@/lib/exportExcel";

export async function exportWeekToPdf(week: WeekData, teamName: string): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const stats = computeWeekStats(week);
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Weekly Work Checklist", 40, 44);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(teamName, 40, 62);
  doc.text(`Week of ${weekRangeLabel(week.startDate, week.endDate)}`, 40, 78);

  doc.setFontSize(10);
  doc.text(
    `Completion: ${stats.completionPct}%  •  Completed: ${stats.completedTasks}/${stats.totalTasks}  •  Remaining: ${stats.remainingTasks}`,
    40,
    96
  );

  let cursorY = 116;

  for (const dayKey of DAY_KEYS) {
    const day = week.days[dayKey];
    const rows: string[][] = [];
    for (const cat of day.categories) {
      for (const task of cat.tasks) {
        rows.push([task.completed ? "X" : "", cat.name, task.text, task.note || ""]);
      }
    }
    if (rows.length === 0) continue;

    if (cursorY > 700) {
      doc.addPage();
      cursorY = 40;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(
      `${DAY_LABELS[dayKey]}  (${day.categories.reduce((n, c) => n + c.tasks.filter((t) => t.completed).length, 0)}/${day.categories.reduce((n, c) => n + c.tasks.length, 0)})`,
      40,
      cursorY
    );

    autoTable(doc, {
      startY: cursorY + 8,
      head: [["Done", "Category", "Task", "Note"]],
      body: rows,
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [63, 85, 70] },
      columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: 90 } },
      margin: { left: 40, right: 40 },
    });

    // @ts-expect-error - lastAutoTable is added by the plugin at runtime
    cursorY = doc.lastAutoTable.finalY + 24;
  }

  if (week.notes.trim()) {
    if (cursorY > 700) {
      doc.addPage();
      cursorY = 40;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Notes / Parking Lot", 40, cursorY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const split = doc.splitTextToSize(week.notes, 515);
    doc.text(split, 40, cursorY + 16);
  }

  const blob = doc.output("blob");
  downloadBlob(blob, `weekly-checklist_${week.startDate}.pdf`);
}
