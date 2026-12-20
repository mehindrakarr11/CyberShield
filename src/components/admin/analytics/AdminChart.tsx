"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ChartPoint {
  label: string;
  value: number;
}

const axis = { fill: "#475569", fontSize: 14 };

/**
 * Charts for the admin overview (Recharts). Loaded only on that page, through AdminChartLazy.
 * "line" = values over time, "bars" = one horizontal bar per name (names stay readable).
 */
export default function AdminChart({
  kind,
  data,
  valueLabel,
  ariaLabel,
  max,
}: {
  kind: "line" | "bars";
  data: ChartPoint[];
  valueLabel: string;
  ariaLabel: string;
  /** fixed top of the value axis (for example 100 for percentages) */
  max?: number;
}) {
  const height = kind === "bars" ? Math.max(180, data.length * 48 + 40) : 260;
  const domain: [number, number | "auto"] = [0, max ?? "auto"];
  const tooltip = (
    <Tooltip formatter={(value) => [value, valueLabel]} labelFormatter={(label) => String(label)} />
  );

  return (
    <div role="img" aria-label={ariaLabel} style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        {kind === "line" ? (
          <LineChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
            <CartesianGrid stroke="#cbd5e1" strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={axis} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} domain={domain} tick={axis} width={40} />
            {tooltip}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#0f766e"
              strokeWidth={3}
              dot={{ r: 4, fill: "#0f766e" }}
              isAnimationActive={false}
            />
          </LineChart>
        ) : (
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 30, bottom: 5, left: 10 }}
          >
            <CartesianGrid stroke="#cbd5e1" strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} domain={domain} tick={axis} />
            <YAxis type="category" dataKey="label" width={150} tick={axis} />
            {tooltip}
            <Bar dataKey="value" fill="#0f766e" radius={[0, 4, 4, 0]} isAnimationActive={false} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
