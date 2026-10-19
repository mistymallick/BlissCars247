import React from 'react';
import Banknote from 'lucide-react-native/icons/banknote';
import BriefcaseBusiness from 'lucide-react-native/icons/briefcase-business';
import Building from 'lucide-react-native/icons/building';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Car from 'lucide-react-native/icons/car';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import CircleQuestionMark from 'lucide-react-native/icons/circle-question-mark';
import Clock from 'lucide-react-native/icons/clock';
import CreditCard from 'lucide-react-native/icons/credit-card';
import Flag from 'lucide-react-native/icons/flag';
import Gem from 'lucide-react-native/icons/gem';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import House from 'lucide-react-native/icons/house';
import KeyRound from 'lucide-react-native/icons/key-round';
import LifeBuoy from 'lucide-react-native/icons/life-buoy';
import Locate from 'lucide-react-native/icons/locate';
import MapPin from 'lucide-react-native/icons/map-pin';
import Minus from 'lucide-react-native/icons/minus';
import Navigation from 'lucide-react-native/icons/navigation';
import Package from 'lucide-react-native/icons/package';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import Share2 from 'lucide-react-native/icons/share-2';
import ShieldAlert from 'lucide-react-native/icons/shield-alert';
import Siren from 'lucide-react-native/icons/siren';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Star from 'lucide-react-native/icons/star';
import UserRound from 'lucide-react-native/icons/user-round';
import Users from 'lucide-react-native/icons/users';
import Wallet from 'lucide-react-native/icons/wallet';
import { colors } from '../theme/colors';

// Icons are imported one by one so the bundle carries only these.
const ICONS = {
  bookings: CalendarCheck,
  card: CreditCard,
  cash: Banknote,
  chevronRight: ChevronRight,
  clock: Clock,
  corporate: Building,
  destination: Flag,
  events: Users,
  help: CircleQuestionMark,
  home: House,
  jobs: BriefcaseBusiness,
  locate: Locate,
  lostItem: Package,
  minus: Minus,
  mobileWallet: Smartphone,
  navigation: Navigation,
  pin: MapPin,
  plus: Plus,
  profile: UserRound,
  rental: KeyRound,
  safety: ShieldAlert,
  school: GraduationCap,
  search: Search,
  share: Share2,
  sos: Siren,
  star: Star,
  support: LifeBuoy,
  taxi: Car,
  wallet: Wallet,
  wedding: Gem,
};

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({
  name,
  size = 22,
  color = colors.text,
  strokeWidth = 2,
}: Props) {
  const Glyph = ICONS[name];
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} />;
}
