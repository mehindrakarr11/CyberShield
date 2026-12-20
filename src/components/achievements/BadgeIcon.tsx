import { Medal } from "lucide-react";
import { badgeIcons } from "./badgeIcons";

export function BadgeIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && badgeIcons[name]) || Medal;
  return <Icon aria-hidden="true" className={className} />;
}
