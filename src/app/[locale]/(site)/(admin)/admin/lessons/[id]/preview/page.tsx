import { notFound } from "next/navigation";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { LessonContent } from "@/components/learning/LessonContent";
import { Alert } from "@/components/ui/Alert";
import { ButtonLink } from "@/components/ui/Button";
import { isUuid } from "@/lib/admin/ids";
import { toTranslated } from "@/lib/admin/payload";
import type { Text3 } from "@/lib/admin/types";
import type { TranslatedText } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import { getLessonDraft } from "@/lib/queries/admin";
import { getCurrentUser } from "@/lib/supabase/server";

// "Preview as learner": the same reading view learners get, but for any status (draft,
// waiting for review, archived). Only admins reach this page. Use the language links in the
// header to check each translation.
export default async function PreviewLessonPage({
  params,
}: PageProps<"/[locale]/admin/lessons/[id]/preview">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();
  const draft = await getLessonDraft(supabase, id);
  if (!draft) notFound();

  const text = (t: Text3) => toTranslated(t) as TranslatedText;
  const takeaways = text(draft.takeaways);

  return (
    <>
      <div className="mb-6 space-y-3">
        <Alert variant="info">{dict.adminEdit.previewBanner}</Alert>
        <ButtonLink href={`/${locale}/admin/lessons/${draft.id}`} variant="outline">
          {dict.adminEdit.backToEditor}
        </ButtonLink>
      </div>
      <div className="max-w-3xl rounded-xl border-2 border-dashed border-line-strong bg-white p-6">
        <LessonContent
          lesson={{
            title: text(draft.title),
            body: text(draft.body),
            takeaways: Object.keys(takeaways).length ? takeaways : null,
            difficulty: draft.difficulty,
            minutes: draft.minutes,
            reviewedBy: draft.reviewedBy || null,
            reviewedOn: draft.reviewedOn || null,
          }}
          locale={locale}
          dict={dict}
        />
      </div>
    </>
  );
}
