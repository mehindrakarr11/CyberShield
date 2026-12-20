"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { ErrorItem, SaveResult } from "@/lib/admin/types";

/** Shared "press Save" behaviour of the quiz and scenario editors. */
export function useSave<D extends { id?: string }>({
  save,
  editHref,
  justSaved,
}: {
  save: (draft: D) => Promise<SaveResult>;
  /** address of the edit page for an item id (used after the first save of a NEW item) */
  editHref: (id: string) => string;
  justSaved: boolean;
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<ErrorItem[]>([]);
  const [saved, setSaved] = useState(justSaved);
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  // Move focus to the list of problems once it is on screen, so it is announced and visible.
  useEffect(() => {
    if (errors.length > 0) summaryRef.current?.focus();
  }, [errors]);

  function submit(draft: D) {
    setSaved(false);
    startTransition(async () => {
      const result = await save(draft);
      if (!result.ok) {
        setErrors(result.errors);
        return;
      }
      setErrors([]);
      if (!draft.id) {
        router.replace(`${editHref(result.id)}?saved=1`);
      } else {
        setSaved(true);
        router.refresh();
      }
    });
  }

  return { errors, saved, pending, summaryRef, submit, clearSaved: () => setSaved(false) };
}
