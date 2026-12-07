import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { MonthlyTrend } from "../../types";
import { useCurrency } from "../../hooks/useAppHooks";

interface SpendingTrendChartProps {
  data: MonthlyTrend[];
  mode?: "spending" | "savings";
  heightClass?: string;
}

export function SpendingTrendChart({
  data,
  mode = "spending",
  heightClass = "h-72",
}: SpendingTrendChartProps) {
  const { format, formatCompact } = useCurrency();

  return (
    <div className={heightClass}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="fynixExpenseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E46F70" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#E46F70" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fynixIncomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#A7E86D" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#A7E86D" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fynixSavingsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#79B85B" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#79B85B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
            axisLine={{ stroke: "var(--color-border)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatCompact(v)}
            width={64}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              color: "var(--color-text)",
              fontSize: "12px",
              boxShadow: "var(--shadow-md)",
            }}
            formatter={(value) => format(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          {mode === "spending" ? (
            <>
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#79B85B"
                strokeWidth={2.25}
                fill="url(#fynixIncomeFill)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#E46F70"
                strokeWidth={2.25}
                fill="url(#fynixExpenseFill)"
              />
            </>
          ) : (
            <Area
              type="monotone"
              dataKey="savings"
              name="Net Savings"
              stroke="#79B85B"
              strokeWidth={2.5}
              fill="url(#fynixSavingsFill)"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
