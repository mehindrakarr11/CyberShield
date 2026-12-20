"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface ScorePoint {
  attempt: number;
  percent: number;
  /** date, already formatted in the visitor's language */
  dateText: string;
}

/**
 * Line chart of quiz scores over time (Recharts). Loaded only on the Progress page, through
 * ScoreChartLazy, so the chart library is not downloaded anywhere else.
 */
export default function ScoreChart({
  data,
  scoreLabel,
  ariaLabel,
}: {
  data: ScorePoint[];
  scoreLabel: string;
  ariaLabel: string;
}) {
  return (
    <div role="img" aria-label={ariaLabel} className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
          <CartesianGrid stroke="#cbd5e1" strokeDasharray="3 3" />
          <XAxis dataKey="attempt" allowDecimals={false} tick={{ fill: "#475569", fontSize: 14 }} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fill: "#475569", fontSize: 14 }} width={50} />
          <Tooltip
            formatter={(value) => [`${value}%`, scoreLabel]}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.dateText ?? ""}
          />
          <Line
            type="monotone"
            dataKey="percent"
            stroke="#0f766e"
            strokeWidth={3}
            dot={{ r: 5, fill: "#0f766e" }}
            activeDot={{ r: 7 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
