import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { MonthlyTrend } from "../../types";
import { useCurrency, useTheme } from "../../hooks/useAppHooks";

interface IncomeExpenseChartProps {
  data: MonthlyTrend[];
  heightClass?: string;
}

export function IncomeExpenseChart({ data, heightClass = "h-72" }: IncomeExpenseChartProps) {
  const { format, formatCompact } = useCurrency();
  const { themeConfig } = useTheme();
  const { income, expenses } = themeConfig.chartColors;

  return (
    <div className={heightClass}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={6}>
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
            cursor={{ fill: "var(--color-surface-subtle)", opacity: 0.6 }}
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
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px", color: "var(--color-text-secondary)" }} />
          <Bar
            dataKey="income"
            name="Income"
            fill={income}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="expenses"
            name="Expenses"
            fill={expenses}
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
