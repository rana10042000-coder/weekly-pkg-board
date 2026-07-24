import type { WeekData } from "@/types";
import { DAY_KEYS, DAY_LABELS } from "@/types";
import { computeWeekStats } from "@/lib/stats";
import { weekRangeLabel } from "@/lib/dates";

function fmtDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString();
}

export async function exportWeekToExcel(week: WeekData, teamName: string): Promise<void> {
  const ExcelJS = (await import("exceljs")).default;
  const stats = computeWeekStats(week);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = teamName;
  workbook.created = new Date();

  // --- Summary sheet ---
  const summary = workbook.addWorksheet("Weekly Summary");
  summary.columns = [
    { header: "Metric", key: "metric", width: 32 },
    { header: "Value", key: "value", width: 24 },
  ];
  summary.addRows([
    { metric: "Team", value: teamName },
    { metric: "Week of", value: weekRangeLabel(week.startDate, week.endDate) },
    { metric: "Total tasks", value: stats.totalTasks },
    { metric: "Completed tasks", value: stats.completedTasks },
    { metric: "Remaining tasks", value: stats.remainingTasks },
    { metric: "Completion %", value: `${stats.completionPct}%` },
    { metric: "Most productive day", value: stats.mostProductiveDay ? DAY_LABELS[stats.mostProductiveDay] : "—" },
    { metric: "Least productive day", value: stats.leastProductiveDay ? DAY_LABELS[stats.leastProductiveDay] : "—" },
    { metric: "Average daily completion", value: `${stats.averageDailyCompletion}%` },
  ]);
  summary.getRow(1).font = { bold: true };
  summary.addRow({});
  summary.addRow({ metric: "Day", value: "Completion" });
  for (const d of DAY_KEYS) {
    summary.addRow({ metric: DAY_LABELS[d], value: `${stats.perDay[d].completed}/${stats.perDay[d].total} (${stats.perDay[d].pct}%)` });
  }

  // --- Daily checklist sheet ---
  const sheet = workbook.addWorksheet("Daily Checklist");
  sheet.columns = [
    { header: "Day", key: "day", width: 12 },
    { header: "Category", key: "category", width: 26 },
    { header: "Task", key: "task", width: 42 },
    { header: "Completed", key: "completed", width: 12 },
    { header: "Completed At", key: "completedAt", width: 22 },
    { header: "Note", key: "note", width: 30 },
  ];
  sheet.getRow(1).font = { bold: true };
  for (const dayKey of DAY_KEYS) {
    const day = week.days[dayKey];
    for (const cat of day.categories) {
      for (const task of cat.tasks) {
        sheet.addRow({
          day: DAY_LABELS[dayKey],
          category: cat.name,
          task: task.text,
          completed: task.completed ? "Yes" : "No",
          completedAt: fmtDate(task.completedAt),
          note: task.note,
        });
      }
    }
  }

  // --- Notes sheet ---
  const notesSheet = workbook.addWorksheet("Weekly Notes");
  notesSheet.getColumn(1).width = 100;
  notesSheet.addRow(["Notes / Parking Lot"]).font = { bold: true };
  const lines = (week.notes || "").split("\n");
  for (const line of lines) {
    notesSheet.addRow([line]);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  downloadBlob(blob, `weekly-checklist_${week.startDate}.xlsx`);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
