import { notFound } from "next/navigation";
import { ScenarioEditor } from "@/components/admin/editor/ScenarioEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { loadLocale } from "@/lib/i18n/server";
import { getScenarioDraft } from "@/lib/queries/admin";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

const isUuid = (v: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export default async function EditScenarioPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/scenarios/[id]">) {
  const { locale, dict } = await loadLocale(params);
  const { id } = await params;
  const { saved } = await searchParams;
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  if (!isUuid(id)) notFound();

  const draft = await getScenarioDraft(supabase, id);
  if (!draft) notFound();
  const options = await getEditorOptions(supabase, locale);
  const s = dict.scenario;

  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.editScenario}</h1>
      <ScenarioEditor
        key={draft.id}
        initial={draft}
        {...options}
        t={dict.adminEdit}
        channelLabels={{
          sms: s.channelSms,
          whatsapp: s.channelWhatsapp,
          email: s.channelEmail,
          call: s.channelCall,
          website: s.channelWebsite,
          social: s.channelSocial,
          other: s.channelOther,
        }}
        levelLabels={{ beginner: dict.learn.beginner, intermediate: dict.learn.intermediate }}
        locale={locale}
        justSaved={saved === "1"}
      />
    </>
  );
}
