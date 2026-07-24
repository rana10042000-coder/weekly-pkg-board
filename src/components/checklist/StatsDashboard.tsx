import type { OverallStats, WeekStats } from "@/types";
import { DAY_KEYS, DAY_LABELS } from "@/types";
import { Card } from "@/components/ui/card";

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--ink-soft)]">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">{value}</p>
      {sub && <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-soft)]">{sub}</p>}
    </Card>
  );
}

export function StatsDashboard({ week, overall }: { week: WeekStats; overall: OverallStats }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-display text-base font-semibold text-[var(--ink)]">This week</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatCard label="Overall completion" value={`${week.completionPct}%`} />
          <StatCard label="Completed tasks" value={week.completedTasks} />
          <StatCard label="Remaining tasks" value={week.remainingTasks} />
          <StatCard label="Completed today" value={week.tasksCompletedToday} />
          <StatCard
            label="Most productive day"
            value={week.mostProductiveDay ? DAY_LABELS[week.mostProductiveDay] : "—"}
            sub={week.mostProductiveDay ? `${week.perDay[week.mostProductiveDay].pct}% done` : undefined}
          />
          <StatCard
            label="Least productive day"
            value={week.leastProductiveDay ? DAY_LABELS[week.leastProductiveDay] : "—"}
            sub={week.leastProductiveDay ? `${week.perDay[week.leastProductiveDay].pct}% done` : undefined}
          />
          <StatCard label="Average daily completion" value={`${week.averageDailyCompletion}%`} />
          <StatCard label="Weekly streak" value={`${overall.weeklyStreak} wk`} sub="≥50% weeks in a row" />
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-base font-semibold text-[var(--ink)]">Overall</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatCard label="Archived weeks" value={overall.archivedWeeksCount} />
          <StatCard label="Weeks tracked" value={overall.totalWeeksTracked} />
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-base font-semibold text-[var(--ink)]">Day breakdown</h3>
        <div className="space-y-2">
          {DAY_KEYS.map((k) => (
            <div key={k} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-sm text-[var(--ink)]">{DAY_LABELS[k]}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--sand)]">
                <div
                  className="h-full rounded-full bg-[var(--moss)]"
                  style={{ width: `${week.perDay[k].pct}%` }}
                />
              </div>
              <span className="w-20 shrink-0 text-right font-mono text-xs text-[var(--ink-soft)]">
                {week.perDay[k].completed}/{week.perDay[k].total}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
