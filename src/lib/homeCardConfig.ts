import {
  Search,
  Calculator,
  MapPin,
  Landmark,
  Banknote,
  UserCheck,
  Download,
  Pin,
  LogIn,
  PiggyBank,
  Percent,
  FileText,
  Globe,
  Link as LinkIcon,
  Shield,
  Smartphone,
  CreditCard,
  Building2,
  Briefcase,
  HelpCircle,
  ExternalLink,
  Award,
  BookOpen,
  Calendar,
  Phone,
  Users,
  Mail,
  Home as HomeIcon,
  type LucideIcon,
} from 'lucide-react';

export const HOME_CARD_ICONS: Record<string, { label: string; component: LucideIcon }> = {
  Globe: { label: 'Globe', component: Globe },
  Link: { label: 'Link', component: LinkIcon },
  ExternalLink: { label: 'External Link', component: ExternalLink },
  Search: { label: 'Search', component: Search },
  Calculator: { label: 'Calculator', component: Calculator },
  PiggyBank: { label: 'Savings', component: PiggyBank },
  Percent: { label: 'Percent / Rates', component: Percent },
  Landmark: { label: 'Bank', component: Landmark },
  Banknote: { label: 'Cash / IPPB', component: Banknote },
  CreditCard: { label: 'Card / Payments', component: CreditCard },
  UserCheck: { label: 'User / Aadhaar', component: UserCheck },
  Users: { label: 'Citizens / Users', component: Users },
  Pin: { label: 'Pin / Location', component: Pin },
  MapPin: { label: 'Map', component: MapPin },
  LogIn: { label: 'Login', component: LogIn },
  FileText: { label: 'Document', component: FileText },
  BookOpen: { label: 'Guide / Book', component: BookOpen },
  Download: { label: 'Download', component: Download },
  Mail: { label: 'Mail / Post', component: Mail },
  Shield: { label: 'Insurance / Shield', component: Shield },
  Smartphone: { label: 'Mobile App', component: Smartphone },
  Building2: { label: 'Office', component: Building2 },
  Briefcase: { label: 'Services', component: Briefcase },
  Calendar: { label: 'Calendar', component: Calendar },
  Phone: { label: 'Helpline', component: Phone },
  Award: { label: 'Award / Scheme', component: Award },
  HelpCircle: { label: 'Help', component: HelpCircle },
  Home: { label: 'Home', component: HomeIcon },
};

export const HOME_CARD_COLORS: { id: string; label: string; textClass: string; swatchClass: string }[] = [
  { id: 'text-ip-red', label: 'India Post Red', textClass: 'text-ip-red', swatchClass: 'bg-[#D8232A]' },
  { id: 'text-[#8B0000]', label: 'Maroon', textClass: 'text-[#8B0000]', swatchClass: 'bg-[#8B0000]' },
  { id: 'text-blue-600', label: 'Blue', textClass: 'text-blue-600', swatchClass: 'bg-blue-600' },
  { id: 'text-rose-600', label: 'Rose', textClass: 'text-rose-600', swatchClass: 'bg-rose-600' },
  { id: 'text-pink-600', label: 'Pink', textClass: 'text-pink-600', swatchClass: 'bg-pink-600' },
  { id: 'text-teal-600', label: 'Teal', textClass: 'text-teal-600', swatchClass: 'bg-teal-600' },
  { id: 'text-emerald-600', label: 'Emerald', textClass: 'text-emerald-600', swatchClass: 'bg-emerald-600' },
  { id: 'text-green-600', label: 'Green', textClass: 'text-green-600', swatchClass: 'bg-green-600' },
  { id: 'text-amber-600', label: 'Amber', textClass: 'text-amber-600', swatchClass: 'bg-amber-600' },
  { id: 'text-orange-600', label: 'Orange', textClass: 'text-orange-600', swatchClass: 'bg-orange-600' },
  { id: 'text-indigo-600', label: 'Indigo', textClass: 'text-indigo-600', swatchClass: 'bg-indigo-600' },
  { id: 'text-purple-600', label: 'Purple', textClass: 'text-purple-600', swatchClass: 'bg-purple-600' },
  { id: 'text-cyan-600', label: 'Cyan', textClass: 'text-cyan-600', swatchClass: 'bg-cyan-600' },
  { id: 'text-slate-600', label: 'Slate', textClass: 'text-slate-600', swatchClass: 'bg-slate-600' },
];

export const getHomeCardIcon = (iconName?: string): LucideIcon => {
  if (iconName && HOME_CARD_ICONS[iconName]) {
    return HOME_CARD_ICONS[iconName].component;
  }
  return Globe;
};

export const getHomeCardColorClass = (colorId?: string): string => {
  const found = HOME_CARD_COLORS.find((c) => c.id === colorId);
  return found ? found.textClass : 'text-ip-red';
};

export const HOME_CARD_LIMITS = {
  TITLE_MAX: 80,
  URL_MAX: 1000,
  ICON_MAX: 50,
  COLOR_MAX: 50,
} as const;

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
