import { FilePlus2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Locale } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/date";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { t as tr } from "@/lib/i18n/localized";
import type { AdminListRow, CategoryOption } from "@/lib/queries/admin";
import type { ContentStatus } from "@/lib/admin/types";
import { setStatusAction } from "@/lib/actions/admin-records";

const statusStyle: Record<ContentStatus, "neutral" | "warning" | "success" | "teal"> = {
  draft: "neutral",
  pending_review: "warning",
  published: "success",
  archived: "teal",
};

/** Table of all quizzes or scenarios, with a "New" button and an "Edit" link per row. */
export function ContentList({
  title,
  intro,
  newLabel,
  basePath,
  countLabel,
  groupLabel,
  archiveKind,
  rows,
  categories,
  locale,
  dict,
}: {
  title: string;
  intro: string;
  newLabel: string;
  /** e.g. "/en/admin/quizzes" */
  basePath: string;
  /** column heading for the item count (questions / steps); leave out for no such column */
  countLabel?: string;
  /** column heading instead of "Topic" (used when a row has its own `group` text) */
  groupLabel?: string;
  /** which table the Archive / Restore buttons change; leave out for no such buttons */
  archiveKind?: "lessons" | "scenarios" | "quizzes" | "resources";
  rows: AdminListRow[];
  categories: CategoryOption[];
  locale: Locale;
  dict: Dictionary;
}) {
  const e = dict.adminEdit;
  const statusLabel: Record<ContentStatus, string> = {
    draft: e.statusDraft,
    pending_review: e.statusPending,
    published: e.statusPublished,
    archived: e.statusArchived,
  };
  const topic = new Map(categories.map((c) => [c.id, tr(c.name, locale)]));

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
          <table className="w-full min-w-[40rem] text-left">
            <thead className="bg-navy-100 text-navy-950">
              <tr>
                {[e.colTitle, groupLabel ?? e.colTopic, e.colStatus, countLabel, e.colUpdated, ""]
                  .filter((h) => h !== undefined)
                  .map((h, i) => (
                    <th key={i} scope="col" className="px-4 py-3 font-bold">
                      {h || <span className="sr-only">{e.edit}</span>}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const name = tr(row.title, locale);
                return (
                  <tr key={row.id} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-semibold">
                      {name}
                    </th>
                    <td className="px-4 py-3">{row.group ?? topic.get(row.category_id) ?? "-"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusStyle[row.status]}>{statusLabel[row.status]}</Badge>
                    </td>
                    {countLabel !== undefined && <td className="px-4 py-3">{row.count ?? 0}</td>}
                    <td className="px-4 py-3">{formatDate(row.updated_at, locale)}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`${basePath}/${row.id}`}
                        className="inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
                      >
                        {e.edit}
                        <span className="sr-only">: {name}</span>
                      </Link>
                      {archiveKind && (
                        <form action={setStatusAction} className="inline">
                          <input type="hidden" name="kind" value={archiveKind} />
                          <input type="hidden" name="id" value={row.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={row.status === "archived" ? "draft" : "archived"}
                          />
                          <button
                            type="submit"
                            className="ml-4 inline-flex min-h-11 items-center font-semibold text-teal-700 underline"
                          >
                            {row.status === "archived" ? e.restore : e.archive}
                            <span className="sr-only">: {name}</span>
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
