import {
  Briefcase,
  Gift,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";

// Admins choose an icon by name. Only the names listed here are available, so a typo
// in the database can never break a page: unknown names fall back to a shield.
const icons: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  gift: Gift,
  "key-round": KeyRound,
  lock: Lock,
  mail: Mail,
  "message-square": MessageSquare,
  phone: Phone,
  shield: ShieldCheck,
  "shopping-cart": ShoppingCart,
  smartphone: Smartphone,
  users: Users,
};

export const categoryIcons = icons;
export const fallbackCategoryIcon: LucideIcon = ShieldCheck;
