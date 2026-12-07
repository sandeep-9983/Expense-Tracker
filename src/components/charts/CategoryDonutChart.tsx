import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { CategoryBreakdown } from "../../types";
import { useCurrency } from "../../hooks/useAppHooks";

const FYNIX_CHART_PALETTE = [
  "#073B32",
  "#79B85B",
  "#A7E86D",
  "#104C3E",
  "#E8B75D",
  "#E46F70",
  "#4E8934",
  "#84918A",
];

interface CategoryDonutChartProps {
  data: CategoryBreakdown[];
  heightClass?: string;
}

export function CategoryDonutChart({ data, heightClass = "h-56" }: CategoryDonutChartProps) {
  const { format } = useCurrency();

  if (data.length === 0) {
    return (
      <div className={`${heightClass} flex items-center justify-center text-sm text-muted`}>
        No expense data for the selected period.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={heightClass}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={3}
              dataKey="amount"
              nameKey="category"
              stroke="var(--color-surface)"
              strokeWidth={2}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={entry.categoryId}
                  fill={entry.color || FYNIX_CHART_PALETTE[idx % FYNIX_CHART_PALETTE.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                borderRadius: "12px",
                color: "var(--color-text)",
                fontSize: "12px",
                boxShadow: "var(--shadow-md)",
              }}
              formatter={(value, name) => [format(Number(value ?? 0)), String(name ?? "")]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2.5">
        {data.slice(0, 6).map((item, idx) => (
          <div key={item.categoryId} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor:
                    item.color || FYNIX_CHART_PALETTE[idx % FYNIX_CHART_PALETTE.length],
                }}
              />
              <span className="text-text-secondary truncate">{item.category}</span>
            </div>
            <div className="flex items-center gap-3 tabular-nums flex-shrink-0">
              <span className="text-xs text-muted">{item.percentage.toFixed(1)}%</span>
              <span className="font-semibold text-text font-heading">{format(item.amount)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
