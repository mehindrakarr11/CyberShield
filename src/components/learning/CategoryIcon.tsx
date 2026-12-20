import { categoryIcons, fallbackCategoryIcon } from "./categoryIcons";

/** Shows the icon an admin chose for a topic (or a shield if the name is unknown). */
export function CategoryIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && categoryIcons[name]) || fallbackCategoryIcon;
  return <Icon aria-hidden="true" className={className} />;
}
