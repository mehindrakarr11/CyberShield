import { Alert } from "@/components/ui/Alert";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { EditText } from "./parts";

/** Save button, "Saved." message and a link back to the list. Sticks to the bottom of the screen. */
export function SaveBar({
  t,
  pending,
  saved,
  backHref,
}: {
  t: EditText;
  pending: boolean;
  saved: boolean;
  backHref: string;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-1 space-y-3 border-t border-line bg-navy-50 px-1 py-4">
      {saved && <Alert variant="success">{t.saved}</Alert>}
      <p className="text-sm text-muted">{t.unsavedHint}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? t.saving : t.save}
        </Button>
        <ButtonLink href={backHref} variant="outline" size="lg">
          {t.backToList}
        </ButtonLink>
      </div>
    </div>
  );
}
