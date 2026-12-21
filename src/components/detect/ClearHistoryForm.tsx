"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { clearHistoryAction } from "@/lib/actions/detection";
import type { DetectText } from "./types";

/** Deleting the whole history needs an explicit tick, because it cannot be undone. */
export function ClearHistoryForm({ t }: { t: DetectText }) {
  const [sure, setSure] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <section
      aria-labelledby="clear-title"
      className="space-y-3 rounded-xl border border-line bg-white p-5"
    >
      <h2 id="clear-title" className="text-xl">
        {t.clearTitle}
      </h2>
      <p className="text-muted">{t.clearText}</p>
      <div className="flex items-start gap-3">
        <input
          id="clear-sure"
          type="checkbox"
          checked={sure}
          onChange={(e) => setSure(e.target.checked)}
          className="mt-1 h-6 w-6 shrink-0 accent-teal-700"
        />
        <label htmlFor="clear-sure">{t.clearConfirm}</label>
      </div>
      {failed && <Alert variant="error">{t.errUnknown}</Alert>}
      <Button
        variant="outline"
        disabled={!sure || pending}
        onClick={() =>
          startTransition(async () => {
            const out = await clearHistoryAction();
            setFailed(!out.ok);
            if (out.ok) {
              setSure(false);
              router.refresh();
            }
          })
        }
      >
        {t.clearButton}
      </Button>
    </section>
  );
}
