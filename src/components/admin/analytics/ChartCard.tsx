import { Card } from "@/components/ui/Card";
import { AdminChartLazy } from "./AdminChartLazy";
import type { ChartPoint } from "./AdminChart";

/**
 * A titled chart with the same numbers underneath as a table ("Show as a table"), so the
 * information never depends on seeing the chart.
 */
export function ChartCard({
  title,
  hint,
  kind,
  data,
  valueLabel,
  columnLabel,
  chartAria,
  showTable,
  noData,
  max,
}: {
  title: string;
  hint?: string;
  kind: "line" | "bars";
  data: ChartPoint[];
  /** name of the numbers (also the table's second column heading) */
  valueLabel: string;
  /** heading of the table's first column */
  columnLabel: string;
  chartAria: string;
  showTable: string;
  noData: string;
  max?: number;
}) {
  return (
    <Card>
      <h2 className="mb-1 text-xl">{title}</h2>
      {hint && <p className="mb-3 text-sm text-muted">{hint}</p>}
      {data.length === 0 ? (
        <p className="text-muted">{noData}</p>
      ) : (
        <>
          <AdminChartLazy
            kind={kind}
            data={data}
            valueLabel={valueLabel}
            ariaLabel={chartAria}
            max={max}
          />
          <details className="mt-3">
            <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-teal-700 underline">
              {showTable}
            </summary>
            <table className="mt-2 w-full text-left">
              <thead className="bg-navy-100 text-navy-950">
                <tr>
                  <th scope="col" className="px-3 py-2 font-bold">
                    {columnLabel}
                  </th>
                  <th scope="col" className="px-3 py-2 font-bold">
                    {valueLabel}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((p, i) => (
                  <tr key={`${p.label}-${i}`} className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-normal">
                      {p.label}
                    </th>
                    <td className="px-3 py-2">{p.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </Card>
  );
}
