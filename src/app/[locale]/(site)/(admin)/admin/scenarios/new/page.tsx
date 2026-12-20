import { ScenarioEditor } from "@/components/admin/editor/ScenarioEditor";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { newScenarioDraft } from "@/lib/admin/defaults";
import { loadLocale } from "@/lib/i18n/server";
import { getEditorOptions } from "@/lib/queries/editor-options";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function NewScenarioPage({
  params,
}: PageProps<"/[locale]/admin/scenarios/new">) {
  const { locale, dict } = await loadLocale(params);
  const { supabase } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;
  const options = await getEditorOptions(supabase, locale);
  const s = dict.scenario;

  return (
    <>
      <h1 className="mb-6 text-3xl">{dict.adminEdit.newScenario}</h1>
      <ScenarioEditor
        initial={newScenarioDraft()}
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
        justSaved={false}
      />
    </>
  );
}
