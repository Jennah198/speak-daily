import { formatDay, formatDuration, parseKey } from "@/lib/dates";
import type { HeatCell } from "@/lib/streak";

/**
 * GitHub-style contribution graph, adapted from the activity heatmap on the
 * ml-road-map profile page. Inline SVG so it scrolls as one piece on a phone.
 * A day that has not happened yet is an outline, so it never reads as a miss.
 */
const CELL = 10;
const GAP = 3;
const PITCH = CELL + GAP;
const LEFT = 22;
const TOP = 16;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Shade by minutes spoken that day: under 1, under 3, under 6, 6 or more. */
function level(seconds: number) {
  if (seconds <= 0) return 0;
  if (seconds < 60) return 1;
  if (seconds < 180) return 2;
  if (seconds < 360) return 3;
  return 4;
}

const FILL = ["fill-muted", "fill-streak/30", "fill-streak/55", "fill-streak/80", "fill-streak"];

export function ActivityGraph({ days, today }: { days: HeatCell[]; today: string }) {
  if (days.length === 0) return null;
  const weeks = Math.ceil(days.length / 7);
  const width = LEFT + weeks * PITCH;
  const height = TOP + 7 * PITCH;

  // Label a column when a month starts inside it (and the very first column).
  const monthLabels: { x: number; label: string }[] = [];
  for (let w = 0; w < weeks; w++) {
    const week = days.slice(w * 7, w * 7 + 7);
    const first = w === 0 ? week[0] : week.find((c) => parseKey(c.date).getDate() === 1);
    if (!first) continue;
    const x = LEFT + w * PITCH;
    const label = MONTHS[parseKey(first.date).getMonth()];
    const prev = monthLabels[monthLabels.length - 1];
    if (!prev || x - prev.x > 28) monthLabels.push({ x, label });
    // A partial first month is too narrow for a label; the new month wins.
    else if (monthLabels.length === 1) monthLabels[0] = { x, label };
  }

  return (
    <div className="flex flex-col gap-3">
      {/* rtl on the scroller keeps the newest weeks in view on narrow screens */}
      <div className="overflow-x-auto" dir="rtl">
        <div dir="ltr" className="inline-block">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Days you practised over the last year"
        >
          {monthLabels.map((m) => (
            <text key={`${m.label}-${m.x}`} x={m.x} y={10} className="fill-muted-foreground text-[9px]">
              {m.label}
            </text>
          ))}
          {["Mon", "Wed", "Fri"].map((d, i) => (
            <text key={d} x={0} y={TOP + (1 + i * 2) * PITCH + 9} className="fill-muted-foreground text-[9px]">
              {d}
            </text>
          ))}
          {days.map((cell, i) => {
            const x = LEFT + Math.floor(i / 7) * PITCH;
            const y = TOP + (i % 7) * PITCH;
            const label = formatDay(cell.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
            if (cell.future)
              return (
                <rect
                  key={cell.date}
                  x={x + 0.5}
                  y={y + 0.5}
                  width={CELL - 1}
                  height={CELL - 1}
                  rx={2}
                  fill="none"
                  className="stroke-border"
                />
              );
            return (
              <rect key={cell.date} x={x} y={y} width={CELL} height={CELL} rx={2} className={FILL[level(cell.seconds)]}>
                <title>
                  {cell.count === 0
                    ? `${label}: no session`
                    : `${label}: ${cell.count} session${cell.count === 1 ? "" : "s"}, ${formatDuration(cell.seconds)}`}
                </title>
              </rect>
            );
          })}
          {(() => {
            const i = days.findIndex((c) => c.date === today);
            if (i < 0) return null;
            return (
              <rect
                x={LEFT + Math.floor(i / 7) * PITCH - 1}
                y={TOP + (i % 7) * PITCH - 1}
                width={CELL + 2}
                height={CELL + 2}
                rx={3}
                fill="none"
                strokeWidth={1.5}
                className="stroke-foreground"
              />
            );
          })()}
        </svg>
        </div>
      </div>
      <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <span>Less</span>
        {FILL.map((f) => (
          <svg key={f} width={CELL} height={CELL} aria-hidden>
            <rect width={CELL} height={CELL} rx={2} className={f} />
          </svg>
        ))}
        <span>More</span>
        <span className="ml-3">Shade = minutes spoken that day</span>
      </div>
    </div>
  );
}
