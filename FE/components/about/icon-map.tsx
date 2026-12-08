import {
  BulbIcon,
  FlagIcon,
  HeartIcon,
  MapPinIcon,
  NewspaperIcon,
  OwlIcon,
  PlaneIcon,
  SearchBadgeIcon,
  ShieldIcon,
  StarIcon,
  SuitcaseIcon,
  TrophyIcon,
  UsersIcon,
} from './icons';

export const ICON_MAP = {
  users: UsersIcon,
  mapPin: MapPinIcon,
  trophy: TrophyIcon,
  star: StarIcon,
  shield: ShieldIcon,
  heart: HeartIcon,
  bulb: BulbIcon,
  plane: PlaneIcon,
  flag: FlagIcon,
  suitcase: SuitcaseIcon,
  newspaper: NewspaperIcon,
  owl: OwlIcon,
  searchBadge: SearchBadgeIcon,
} as const;

export type IconKey = keyof typeof ICON_MAP;
