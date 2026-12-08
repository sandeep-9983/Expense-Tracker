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
import { useCurrency, useTheme } from "../../hooks/useAppHooks";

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
  const { theme, themeConfig } = useTheme();
  const { income, expenses, savings } = themeConfig.chartColors;

  const expenseGradId = `themeExpenseFill-${theme}`;
  const incomeGradId = `themeIncomeFill-${theme}`;
  const savingsGradId = `themeSavingsFill-${theme}`;

  return (
    <div className={heightClass}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={expenseGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={expenses} stopOpacity={0.26} />
              <stop offset="95%" stopColor={expenses} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={incomeGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={income} stopOpacity={0.32} />
              <stop offset="95%" stopColor={income} stopOpacity={0} />
            </linearGradient>
            <linearGradient id={savingsGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={savings} stopOpacity={0.3} />
              <stop offset="95%" stopColor={savings} stopOpacity={0} />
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
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px", color: "var(--color-text-secondary)" }} />
          {mode === "spending" ? (
            <>
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke={income}
                strokeWidth={2.25}
                fill={`url(#${incomeGradId})`}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke={expenses}
                strokeWidth={2.25}
                fill={`url(#${expenseGradId})`}
              />
            </>
          ) : (
            <Area
              type="monotone"
              dataKey="savings"
              name="Net Savings"
              stroke={savings}
              strokeWidth={2.5}
              fill={`url(#${savingsGradId})`}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
