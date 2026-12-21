"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { updateReportStatusAction } from "@/lib/actions/detection";
import { reportStatuses } from "@/lib/validation/detection";
import type { DetectText } from "./types";

/** Admin: change the status of one scam report. */
export function ReportStatusForm({
  id,
  current,
  t,
  labels,
}: {
  id: string;
  current: (typeof reportStatuses)[number];
  t: DetectText;
  /** texts from the admin section of the dictionary */
  labels: { field: string; button: string; saved: string; failed: string };
}) {
  const [status, setStatus] = useState(current);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const names: Record<(typeof reportStatuses)[number], string> = {
    new: t.statusNew,
    reviewing: t.statusReviewing,
    resolved: t.statusResolved,
    dismissed: t.statusDismissed,
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={`status-${id}`} className="sr-only">
        {labels.field}
      </label>
      <select
        id={`status-${id}`}
        value={status}
        disabled={pending}
        onChange={(e) => setStatus(e.target.value as typeof status)}
        className="min-h-11 rounded-lg border-2 border-line-strong bg-white px-2"
      >
        {reportStatuses.map((s) => (
          <option key={s} value={s}>
            {names[s]}
          </option>
        ))}
      </select>
      <Button
        variant="outline"
        disabled={pending || status === current}
        onClick={() =>
          startTransition(async () => {
            const out = await updateReportStatusAction({ id, status });
            setMessage({ ok: out.ok, text: out.ok ? labels.saved : labels.failed });
            if (out.ok) router.refresh();
          })
        }
      >
        {labels.button}
      </Button>
      {message && (
        <span role="status" className={message.ok ? "text-success-fg" : "text-danger-fg"}>
          {message.text}
        </span>
      )}
    </div>
  );
}
