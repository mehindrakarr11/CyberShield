import { BookOpen } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NotConfigured } from "@/components/layout/NotConfigured";
import { LessonCard } from "@/components/learning/LessonCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageContainer } from "@/components/ui/PageContainer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { t } from "@/lib/i18n/localized";
import { loadLocale } from "@/lib/i18n/server";
import {
  getCategoryBySlug,
  getCompletedLessonIds,
  getPublishedLessons,
} from "@/lib/queries/content";
import { percentComplete } from "@/lib/scoring/progress";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[category]">): Promise<Metadata> {
  const { locale, category } = await params;
  const { supabase } = await getCurrentUser();
  const found = supabase ? await getCategoryBySlug(supabase, category).catch(() => null) : null;
  return found && (locale === "en" || locale === "kn" || locale === "hi")
    ? { title: t(found.name, locale) }
    : {};
}

export default async function CategoryPage({ params }: PageProps<"/[locale]/learn/[category]">) {
  const { locale, dict } = await loadLocale(params);
  const { category: slug } = await params;

  const { supabase, user } = await getCurrentUser();
  if (!supabase) return <NotConfigured message={dict.auth.notConfigured} />;

  const category = await getCategoryBySlug(supabase, slug);
  if (!category) notFound();

  const [allLessons, completed] = await Promise.all([
    getPublishedLessons(supabase),
    user ? getCompletedLessonIds(supabase, user.id) : Promise.resolve(new Set<string>()),
  ]);
  const lessons = allLessons.filter((l) => l.category_id === category.id);
  const done = lessons.filter((l) => completed.has(l.id)).length;

  return (
    <PageContainer className="py-10">
      <Breadcrumbs
        label={dict.nav.breadcrumb}
        items={[
          { label: dict.learn.title, href: `/${locale}/learn` },
          { label: t(category.name, locale) },
        ]}
      />
      <h1 className="mb-2 text-3xl">{t(category.name, locale)}</h1>
      <p className="mb-6 text-lg text-muted">{t(category.description, locale)}</p>

      {user && lessons.length > 0 && (
        <div className="mb-8 max-w-md">
          <ProgressBar
            value={percentComplete(done, lessons.length)}
            label={dict.learn.yourProgress}
          />
        </div>
      )}

      {lessons.length === 0 ? (
        <EmptyState icon={BookOpen} title={dict.learn.categoryEmpty} />
      ) : (
        <ol className="grid gap-5 md:grid-cols-2">
          {lessons.map((lesson) => (
            <li key={lesson.id}>
              <LessonCard
                lesson={lesson}
                href={`/${locale}/learn/${category.slug}/${lesson.slug}`}
                locale={locale}
                dict={dict}
                completed={completed.has(lesson.id)}
              />
            </li>
          ))}
        </ol>
      )}
    </PageContainer>
  );
}
