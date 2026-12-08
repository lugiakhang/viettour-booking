import type { IconKey } from '@/components/about/icon-map';

export type AccentColor = 'blue' | 'green' | 'gold' | 'red';

export interface StatItem {
  id: string;
  icon: IconKey;
  value: string;
  label: string;
  color: AccentColor;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarUrl: string;
}

export interface CoreValue {
  id: string;
  icon: IconKey;
  title: string;
  description: string;
  color: AccentColor;
}

export interface Partner {
  id: string;
  name: string;
  icon: IconKey;
  textColor: string;
}
