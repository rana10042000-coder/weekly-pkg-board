import { generateId } from "@/lib/id";
import type { Category, DayKey, DayPlan, Task } from "@/types";
import { DAY_KEYS } from "@/types";

function makeTask(text: string): Task {
  const now = new Date().toISOString();
  return {
    id: generateId("task"),
    text,
    completed: false,
    note: "",
    completedAt: null,
    lastModifiedAt: now,
    createdAt: now,
  };
}

function makeCategory(name: string, tasks: string[]): Category {
  return {
    id: generateId("cat"),
    name,
    collapsed: false,
    tasks: tasks.map(makeTask),
  };
}

const TEMPLATE: Record<DayKey, { category: string; tasks: string[] }[]> = {
  monday: [
    { category: "Meeting / Prep", tasks: ["New toy meeting preparation", "Printing approval (Sabtu batch)"] },
    { category: "DSO / Printing", tasks: ["DSO checking", "Printing approval"] },
    { category: "PIS / Running Change", tasks: ["PIS checking / making", "Running change checking / making", "Artwork release to vendor"] },
    { category: "Layout, Sample & Submission", tasks: ["Check MC layout", "Check approve sample", "DRM west", "Mechanical submission"] },
    { category: "Print / Ship Prep", tasks: ["Shadeband / drawdown / Epson print", "PPOS if needed"] },
    { category: "Administrative", tasks: ["Fill web tracking", "Reply outstanding email (max 24h)"] },
    { category: "Special", tasks: ["Staff Town Hall", "Safety Walk"] },
  ],
  tuesday: [
    { category: "Meetings", tasks: ["New Toy Meeting (East)", "New Toy Meeting (West)"] },
    { category: "DSO / Printing", tasks: ["DSO checking", "Printing approval"] },
    { category: "Artwork & Language", tasks: ["Checklist: pkg artwork release (FEP wk3)", "Check EP/FEP language (wk5), inform MOA", "Check Farhan database (FEP wk5 language)"] },
    { category: "Layout, Sample & Submission", tasks: ["Check MC layout", "Check approve sample", "Check sample kirim", "Mechanical submission"] },
    { category: "Print / Ship Prep", tasks: ["Shadeband / drawdown / Epson print", "PPOS if needed"] },
    { category: "Administrative", tasks: ["Fill web tracking", "Reply outstanding email (max 24h)"] },
  ],
  wednesday: [
    { category: "Meeting / Prep", tasks: ["DRM preparation"] },
    { category: "DSO / Printing", tasks: ["DSO checking", "Printing approval", "Market label making / approval"] },
    { category: "Layout, Sample & Submission", tasks: ["Check MC layout", "Check approve sample", "Mechanical submission"] },
    { category: "Print / Ship Prep", tasks: ["Shadeband / drawdown / Epson print", "PPOS if needed"] },
    { category: "Administrative", tasks: ["Fill web tracking", "Reply outstanding email (max 24h)"] },
  ],
  thursday: [
    { category: "Meeting", tasks: ["DRM"] },
    { category: "DSO / Printing", tasks: ["DSO checking", "Printing approval"] },
    { category: "Layout, Sample & Submission", tasks: ["Check MC layout", "Check approve sample", "Check sample kirim", "Mechanical submission"] },
    { category: "Print / Ship Prep", tasks: ["Shadeband / drawdown / Epson print", "PPOS if needed"] },
    { category: "Administrative", tasks: ["Fill web tracking", "Reply outstanding email (max 24h)"] },
  ],
  friday: [
    { category: "DSO / Printing", tasks: ["DSO checking", "Printing approval"] },
    { category: "Layout, Sample & Submission", tasks: ["Check MC layout", "Check approve sample", "Mechanical submission"] },
    { category: "Print / Ship Prep", tasks: ["Shadeband / drawdown / Epson print", "PPOS if needed"] },
    { category: "Administrative", tasks: ["Fill web tracking", "Reply outstanding email (max 24h)"] },
    { category: "Special", tasks: ["Kaizen", "Kerja Bersama"] },
  ],
};

export function buildDefaultDays(): Record<DayKey, DayPlan> {
  const days = {} as Record<DayKey, DayPlan>;
  for (const key of DAY_KEYS) {
    days[key] = {
      key,
      categories: TEMPLATE[key].map((c) => makeCategory(c.category, c.tasks)),
    };
  }
  return days;
}

export function buildEmptyDays(): Record<DayKey, DayPlan> {
  const days = {} as Record<DayKey, DayPlan>;
  for (const key of DAY_KEYS) {
    days[key] = { key, categories: [] };
  }
  return days;
}
