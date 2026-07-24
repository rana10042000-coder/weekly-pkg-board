import type { AppState, Category, DayKey, DayPlan, Task, WeekData } from "@/types";
import { DAY_KEYS, DAY_LABELS } from "@/types";
import { generateId } from "@/lib/id";
import { buildEmptyDays } from "@/data/defaultTemplate";
import { weekIdFor } from "@/lib/dates";
import { addDays, parseISO, format } from "date-fns";

export class ImportValidationError extends Error {}

export interface ImportResult {
  kind: "full-state" | "week" | "tasks";
  state?: AppState;
  weeks?: WeekData[];
}

function dayLabelToKey(label: string): DayKey | null {
  const norm = label.trim().toLowerCase();
  return (DAY_KEYS.find((k) => DAY_LABELS[k].toLowerCase() === norm) ?? null) as DayKey | null;
}

function makeTaskRow(text: string, completed: boolean, completedAt: string | null, note: string): Task {
  const now = new Date().toISOString();
  return {
    id: generateId("task"),
    text,
    completed,
    note: note || "",
    completedAt,
    lastModifiedAt: now,
    createdAt: now,
  };
}

function isAppState(obj: unknown): obj is AppState {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return typeof o.currentWeekId === "string" && typeof o.weeks === "object" && typeof o.settings === "object";
}

function isWeekData(obj: unknown): obj is WeekData {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return typeof o.id === "string" && typeof o.startDate === "string" && typeof o.days === "object";
}

export async function importJson(file: File): Promise<ImportResult> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ImportValidationError("This file isn't valid JSON. Check the file and try again.");
  }

  if (isAppState(parsed)) {
    return { kind: "full-state", state: parsed };
  }
  if (isWeekData(parsed)) {
    return { kind: "week", weeks: [parsed] };
  }
  if (Array.isArray(parsed) && parsed.every(isWeekData)) {
    return { kind: "week", weeks: parsed };
  }

  throw new ImportValidationError(
    "This JSON file doesn't match the expected structure (full backup or a week export)."
  );
}

/** Expected CSV columns: Day,Category,Task,Completed,Completed At,Note */
export async function importCsv(file: File, targetWeekId: string): Promise<ImportResult> {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new ImportValidationError("This CSV file has no data rows.");
  }

  const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const dayIdx = header.indexOf("day");
  const catIdx = header.indexOf("category");
  const taskIdx = header.indexOf("task");
  const doneIdx = header.indexOf("completed");
  const completedAtIdx = header.indexOf("completed at");
  const noteIdx = header.indexOf("note");

  if (dayIdx === -1 || catIdx === -1 || taskIdx === -1) {
    throw new ImportValidationError(
      "CSV must include at least Day, Category, and Task columns."
    );
  }

  const days = buildEmptyDays();
  const catMap = new Map<string, Category>();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const dayLabel = cols[dayIdx]?.trim();
    const dayKey = dayLabelToKey(dayLabel || "");
    if (!dayKey) continue;

    const categoryName = cols[catIdx]?.trim() || "Uncategorized";
    const taskText = cols[taskIdx]?.trim();
    if (!taskText) continue;
    const completed = /^(y|yes|true|1|x)$/i.test(cols[doneIdx]?.trim() || "");
    const completedAt = completedAtIdx !== -1 && cols[completedAtIdx]?.trim() ? new Date(cols[completedAtIdx]).toISOString() : completed ? new Date().toISOString() : null;
    const note = noteIdx !== -1 ? cols[noteIdx] ?? "" : "";

    const mapKey = `${dayKey}::${categoryName}`;
    let cat = catMap.get(mapKey);
    if (!cat) {
      cat = { id: generateId("cat"), name: categoryName, collapsed: false, tasks: [] };
      catMap.set(mapKey, cat);
      days[dayKey].categories.push(cat);
    }
    cat.tasks.push(makeTaskRow(taskText, completed, completedAt, note));
  }

  const week = weekFromDays(targetWeekId, days);
  return { kind: "week", weeks: [week] };
}

/** Expected XLSX: a "Daily Checklist" sheet with Day, Category, Task, Completed, Completed At, Note columns. */
export async function importXlsx(file: File, targetWeekId: string): Promise<ImportResult> {
  const ExcelJS = (await import("exceljs")).default;
  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch {
    throw new ImportValidationError("This file couldn't be read as an Excel workbook.");
  }

  const sheet = workbook.getWorksheet("Daily Checklist") ?? workbook.worksheets[0];
  if (!sheet) {
    throw new ImportValidationError("No worksheet found in this Excel file.");
  }

  const headerRow = sheet.getRow(1).values as unknown[];
  const header = headerRow.map((v) => (typeof v === "string" ? v.trim().toLowerCase() : ""));
  const dayIdx = header.indexOf("day");
  const catIdx = header.indexOf("category");
  const taskIdx = header.indexOf("task");
  const doneIdx = header.indexOf("completed");
  const completedAtIdx = header.indexOf("completed at");
  const noteIdx = header.indexOf("note");

  if (dayIdx === -1 || catIdx === -1 || taskIdx === -1) {
    throw new ImportValidationError(
      "Excel sheet must include Day, Category, and Task columns (as produced by this app's export)."
    );
  }

  const days = buildEmptyDays();
  const catMap = new Map<string, Category>();

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const values = row.values as unknown[];
    const dayLabel = String(values[dayIdx] ?? "").trim();
    const dayKey = dayLabelToKey(dayLabel);
    if (!dayKey) return;
    const categoryName = String(values[catIdx] ?? "").trim() || "Uncategorized";
    const taskText = String(values[taskIdx] ?? "").trim();
    if (!taskText) return;
    const completed = /^(y|yes|true|1|x)$/i.test(String(values[doneIdx] ?? "").trim());
    const rawDate = completedAtIdx !== -1 ? values[completedAtIdx] : null;
    const completedAt = rawDate ? new Date(String(rawDate)).toISOString() : completed ? new Date().toISOString() : null;
    const note = noteIdx !== -1 ? String(values[noteIdx] ?? "") : "";

    const mapKey = `${dayKey}::${categoryName}`;
    let cat = catMap.get(mapKey);
    if (!cat) {
      cat = { id: generateId("cat"), name: categoryName, collapsed: false, tasks: [] };
      catMap.set(mapKey, cat);
      days[dayKey].categories.push(cat);
    }
    cat.tasks.push(makeTaskRow(taskText, completed, completedAt, note));
  });

  const week = weekFromDays(targetWeekId, days);
  return { kind: "week", weeks: [week] };
}

function weekFromDays(weekId: string, days: Record<DayKey, DayPlan>): WeekData {
  const monday = parseISO(weekId);
  const friday = addDays(monday, 4);
  const now = new Date().toISOString();
  return {
    id: weekId,
    startDate: weekId,
    endDate: format(friday, "yyyy-MM-dd"),
    days,
    notes: "",
    createdAt: now,
    updatedAt: now,
    archived: false,
  };
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

export async function importFile(file: File, targetWeekId?: string): Promise<ImportResult> {
  const name = file.name.toLowerCase();
  const week = targetWeekId ?? weekIdFor(new Date());
  if (name.endsWith(".json")) return importJson(file);
  if (name.endsWith(".csv")) return importCsv(file, week);
  if (name.endsWith(".xlsx")) return importXlsx(file, week);
  throw new ImportValidationError("Unsupported file type. Please use .json, .csv, or .xlsx.");
}
