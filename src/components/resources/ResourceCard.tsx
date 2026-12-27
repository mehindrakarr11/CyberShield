import { ExternalLink, Phone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import type { Locale } from "@/lib/i18n/config";
import { formatDate } from "@/lib/i18n/date";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/localized";
import type { Resource, ResourceType } from "@/types/content";

const typeLabel: Record<ResourceType, keyof Dictionary["resources"]> = {
  helpline: "typeHelpline",
  official_portal: "typeOfficialPortal",
  guide: "typeGuide",
  organisation: "typeOrganisation",
};

/** One helpline, portal or guide. Phone numbers are tap-to-call; websites open in a new tab. */
export function ResourceCard({
  resource,
  locale,
  dict,
}: {
  resource: Resource;
  locale: Locale;
  dict: Dictionary;
}) {
  const r = dict.resources;
  return (
    <Card className="flex h-full flex-col transition-all duration-200 hover:border-teal-600/40 hover:shadow-card-hover">
      <div className="mb-3">
        <Badge variant="teal">{r[typeLabel[resource.type]]}</Badge>
      </div>
      <CardTitle>{t(resource.name, locale)}</CardTitle>
      <p className="mb-5 flex-1 text-muted">{t(resource.description, locale)}</p>

      <div className="mb-4 flex flex-wrap gap-3">
        {resource.phone && (
          <a
            href={`tel:${resource.phone.replace(/[^\d+]/g, "")}`}
            className={buttonClasses("primary")}
          >
            <Phone aria-hidden="true" className="h-5 w-5" />
            {format(r.call, { phone: resource.phone })}
          </a>
        )}
        {resource.website_url && (
          <a
            href={resource.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("outline")}
          >
            <ExternalLink aria-hidden="true" className="h-5 w-5" />
            <span>
              {r.visitSite} <span className="sr-only">{r.opensNewTab}</span>
            </span>
          </a>
        )}
      </div>

      <p className="flex items-center gap-2 text-sm text-muted">
        <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-700" />
        {format(r.lastVerified, { date: formatDate(resource.last_verified_on, locale) })}
      </p>
    </Card>
  );
}
