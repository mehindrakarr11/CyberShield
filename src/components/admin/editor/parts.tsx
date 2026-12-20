"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import type { ContentStatus, ErrorItem } from "@/lib/admin/types";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";

export type EditText = Dictionary["adminEdit"];

export function Section({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section aria-labelledby={id} className="space-y-4 rounded-xl border border-line bg-white p-5">
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Heading of one question/step/option with move up, move down and remove buttons. */
export function ItemHeader({
  title,
  index,
  count,
  onMove,
  onRemove,
  removeLabel,
  moveUpLabel,
  moveDownLabel,
  canRemove = true,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
  removeLabel: string;
  moveUpLabel: string;
  moveDownLabel: string;
  canRemove?: boolean;
}) {
  const icon = "h-5 w-5";
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xl">{title}</h3>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          aria-label={`${moveUpLabel}: ${title}`}
        >
          <ArrowUp aria-hidden="true" className={icon} />
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={index === count - 1}
          onClick={() => onMove(1)}
          aria-label={`${moveDownLabel}: ${title}`}
        >
          <ArrowDown aria-hidden="true" className={icon} />
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`${removeLabel}: ${title}`}
        >
          <Trash2 aria-hidden="true" className={icon} />
        </Button>
      </div>
    </div>
  );
}

interface PublishValues {
  categoryId: string;
  lessonId: string;
  slug: string;
  status: ContentStatus;
  reviewedBy: string;
  reviewedOn: string;
}

/** Topic, related lesson and web-address name. */
export function DetailsFields({
  values,
  onChange,
  categories,
  lessons,
  t,
}: {
  values: Pick<PublishValues, "categoryId" | "lessonId" | "slug">;
  onChange: (patch: Partial<PublishValues>) => void;
  categories: { value: string; label: string }[];
  lessons: { value: string; label: string; categoryId: string }[];
  t: EditText;
}) {
  return (
    <>
      <SelectField
        label={t.fieldTopic}
        value={values.categoryId}
        onChange={(e) => onChange({ categoryId: e.target.value, lessonId: "" })}
        options={[{ value: "", label: "-" }, ...categories]}
      />
      <SelectField
        label={t.fieldLesson}
        value={values.lessonId}
        onChange={(e) => onChange({ lessonId: e.target.value })}
        options={[
          { value: "", label: t.noLesson },
          ...lessons.filter((l) => l.categoryId === values.categoryId),
        ]}
      />
      <TextField
        label={t.fieldSlug}
        hint={t.slugHint}
        value={values.slug}
        onChange={(e) => onChange({ slug: e.target.value })}
        maxLength={100}
        autoCapitalize="none"
        spellCheck={false}
      />
    </>
  );
}

/** Status, reviewer name and review date. */
export function PublishFields({
  values,
  onChange,
  t,
}: {
  values: Pick<PublishValues, "status" | "reviewedBy" | "reviewedOn">;
  onChange: (patch: Partial<PublishValues>) => void;
  t: EditText;
}) {
  return (
    <>
      <p className="text-muted">{t.publishHint}</p>
      <SelectField
        label={t.fieldStatus}
        value={values.status}
        onChange={(e) => onChange({ status: e.target.value as ContentStatus })}
        options={[
          { value: "draft", label: t.statusDraft },
          { value: "pending_review", label: t.statusPending },
          { value: "published", label: t.statusPublished },
          { value: "archived", label: t.statusArchived },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label={t.fieldReviewedBy}
          value={values.reviewedBy}
          onChange={(e) => onChange({ reviewedBy: e.target.value })}
          maxLength={200}
        />
        <TextField
          label={t.fieldReviewedOn}
          type="date"
          value={values.reviewedOn}
          onChange={(e) => onChange({ reviewedOn: e.target.value })}
        />
      </div>
    </>
  );
}

/** "q2.o3" -> "Question 2 · Option 3". */
function whereText(at: string | undefined, t: EditText): string {
  if (!at) return "";
  const parts = at.split(".").map((part) => {
    const n = Number(part.slice(1));
    switch (part[0]) {
      case "q":
        return format(t.questionN, { n });
      case "o":
        return format(t.optionN, { n });
      case "s":
        return format(t.stepN, { n });
      case "c":
        return format(t.choiceN, { n });
      default:
        return part;
    }
  });
  return parts.join(" · ");
}

/** List of problems shown above the Save button. Receives focus so screen readers announce it. */
export function ErrorSummary({
  errors,
  t,
  summaryRef,
}: {
  errors: ErrorItem[];
  t: EditText;
  summaryRef: React.RefObject<HTMLDivElement | null>;
}) {
  if (errors.length === 0) return null;
  return (
    <div ref={summaryRef} tabIndex={-1} className="outline-none">
      <Alert variant="error" title={t.errorsTitle}>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {errors.map((error, i) => (
            <li key={i}>
              {error.at && <strong>{whereText(error.at, t)}: </strong>}
              {t.err[error.code]}
            </li>
          ))}
        </ul>
      </Alert>
    </div>
  );
}
