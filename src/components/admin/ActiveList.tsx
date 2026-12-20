import { FilePlus2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export interface ActiveRow {
  id: string;
  name: string;
  /** second column, already translated (a rule, a web address name ...) */
  detail: string;
  order: number;
  active: boolean;
}

/** Table of topics or badges: they have no draft/published status, only "visible" or "hidden". */
export function ActiveList({
  title,
  intro,
  newLabel,
  basePath,
  detailLabel,
  rows,
  dict,
}: {
  title: string;
  intro: string;
  newLabel: string;
  basePath: string;
  detailLabel: string;
  rows: ActiveRow[];
  dict: Dictionary;
}) {
  const e = dict.adminEdit;
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">{title}</h1>
        <ButtonLink href={`${basePath}/new`}>{newLabel}</ButtonLink>
      </div>
      <p className="mb-6 text-muted">{intro}</p>
      {rows.length === 0 ? (
        <EmptyState icon={FilePlus2} title={e.noneYet} />
      ) : (
        <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[36rem] text-left">
            <thead className="bg-navy-100 text-navy-950">
              <tr>
                {[e.colName, detailLabel, e.colOrder, e.colVisible, ""].map((h, i) => (
                  <th key={i} scope="col" className="px-4 py-3 font-bold">
                    {h || <span className="sr-only">{e.edit}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {row.name}
                  </th>
                  <td className="px-4 py-3">{row.detail}</td>
                  <td className="px-4 py-3">{row.order}</td>
                  <td className="px-4 py-3">
                    <Badge variant={row.active ? "success" : "neutral"}>
                      {row.active ? e.visibleYes : e.visibleNo}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`${basePath}/${row.id}`}
                      className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
                    >
                      {e.edit}
                      <span className="sr-only">: {row.name}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
