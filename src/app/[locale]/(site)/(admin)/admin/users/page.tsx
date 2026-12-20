import { Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { localeNames, type Locale } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/date";
import { loadLocale } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/server";

interface UserRow {
  id: string;
  full_name: string;
  preferred_language: Locale;
  age_group: "student" | "adult" | "senior" | null;
  role: "learner" | "admin";
  created_at: string;
}

const LIMIT = 500;

// Read-only list of learners. There is no email column: emails stay inside Supabase Auth,
// so this page cannot leak them (requirements FR-ADM-12 and NFR-PRIV-03).
export default async function AdminUsersPage({ params }: PageProps<"/[locale]/admin/users">) {
  const { locale, dict } = await loadLocale(params);
  const a = dict.admin;
  const { supabase } = await getCurrentUser();

  let users: UserRow[] = [];
  const counts = {
    lessons: new Map<string, number>(),
    scenarios: new Map<string, number>(),
    quizzes: new Map<string, number>(),
  };

  if (supabase) {
    const [profiles, lessonRows, scenarioRows, quizRows] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, preferred_language, age_group, role, created_at")
        .order("created_at", { ascending: false })
        .limit(LIMIT),
      supabase.from("lesson_progress").select("user_id").not("completed_at", "is", null),
      supabase.from("scenario_attempts").select("user_id"),
      supabase.from("quiz_attempts").select("user_id"),
    ]);
    users = (profiles.data ?? []) as UserRow[];
    const tally = (rows: { user_id: string }[] | null, into: Map<string, number>) =>
      (rows ?? []).forEach((r) => into.set(r.user_id, (into.get(r.user_id) ?? 0) + 1));
    tally(lessonRows.data, counts.lessons);
    tally(scenarioRows.data, counts.scenarios);
    tally(quizRows.data, counts.quizzes);
  }

  const ageLabel = {
    student: dict.auth.ageStudent,
    adult: dict.auth.ageAdult,
    senior: dict.auth.ageSenior,
  };

  return (
    <>
      <h1 className="mb-2 text-3xl">{a.users}</h1>
      <p className="mb-6 text-muted">{a.usersIntro}</p>

      {users.length === 0 ? (
        <EmptyState icon={Users} title={a.noUsers} />
      ) : (
        <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[40rem] text-left">
            <thead className="bg-navy-100 text-navy-950">
              <tr>
                {[
                  a.colName,
                  a.colLanguage,
                  a.colAge,
                  a.colRole,
                  a.colJoined,
                  a.colLessons,
                  a.colScenarios,
                  a.colQuizzes,
                ].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {u.full_name}
                  </th>
                  <td className="px-4 py-3">
                    {localeNames[u.preferred_language] ?? u.preferred_language}
                  </td>
                  <td className="px-4 py-3">
                    {u.age_group ? ageLabel[u.age_group] : a.ageUnknown}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === "admin" ? "warning" : "neutral"}>
                      {u.role === "admin" ? a.roleAdmin : a.roleLearner}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{formatDate(u.created_at, locale)}</td>
                  <td className="px-4 py-3">{counts.lessons.get(u.id) ?? 0}</td>
                  <td className="px-4 py-3">{counts.scenarios.get(u.id) ?? 0}</td>
                  <td className="px-4 py-3">{counts.quizzes.get(u.id) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
