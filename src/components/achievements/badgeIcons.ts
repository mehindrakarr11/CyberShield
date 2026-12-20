import {
  Award,
  BookOpen,
  CheckCircle2,
  Flag,
  Medal,
  Route,
  ShieldCheck,
  Star,
  Trophy,
  type LucideIcon,
} from "lucide-react";

// Admins pick a badge icon by name. Only these names exist, so a typo in the database
// can never break a page: unknown names fall back to a medal.
export const badgeIcons: Record<string, LucideIcon> = {
  award: Award,
  "book-open": BookOpen,
  "check-circle": CheckCircle2,
  flag: Flag,
  medal: Medal,
  route: Route,
  shield: ShieldCheck,
  star: Star,
  trophy: Trophy,
};

export const badgeIconNames = Object.keys(badgeIcons);
