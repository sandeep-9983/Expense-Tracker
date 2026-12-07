import {
  Briefcase,
  Building2,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Plane,
  PlusCircle,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Target,
  TrendingUp,
  UtensilsCrossed,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Home,
  UtensilsCrossed,
  Utensils: UtensilsCrossed,
  Car,
  Zap,
  HeartPulse,
  Film,
  ShoppingBag,
  GraduationCap,
  Repeat,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  Building2,
  Gift,
  PlusCircle,
  ShieldCheck,
  Plane,
  Target,
  Tag,
};

export function CategoryIcon({
  name,
  className = "h-4 w-4",
}: {
  name?: string;
  className?: string;
}) {
  const IconComponent = (name && ICON_MAP[name]) || Tag;
  return <IconComponent className={className} aria-hidden="true" />;
}
