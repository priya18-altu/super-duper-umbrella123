import {
  EventCategory,
  ExpenseCategory,
  ChecklistGroup,
  FestivalCategory,
} from './types';

export const colors = {
  background: '#FAF7F2',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EEE6',
  border: '#E9E1D6',
  borderStrong: '#D8CEC0',

  primary: '#FF5A36',
  primaryDark: '#E04422',
  primarySoft: '#FFF0EC',

  indigo: '#4F46E5',
  indigoSoft: '#EEF2FF',

  text: '#1C1917',
  textSecondary: '#57534E',
  textMuted: '#8B8379',
  textOnPrimary: '#FFFFFF',

  success: '#059669',
  successSoft: '#ECFDF5',

  warning: '#D97706',
  warningSoft: '#FFFBEB',

  danger: '#DC2626',
  dangerSoft: '#FEF2F2',

  tabBarBg: '#FFFFFF',
  overlay: 'rgba(28, 25, 23, 0.45)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export interface CategoryMeta {
  label: string;
  color: string;
  bg: string;
  icon:
    | 'musical-notes'
    | 'hardware-chip'
    | 'color-palette'
    | 'flame'
    | 'leaf'
    | 'fast-food'
    | 'construct'
    | 'people'
    | 'sparkles';
}

export const FESTIVAL_CATEGORY_META: Record<FestivalCategory, CategoryMeta> = {
  Cultural: {
    label: 'Cultural',
    color: '#E11D48',
    bg: '#FFE4E6',
    icon: 'color-palette',
  },
  Traditional: {
    label: 'Traditional',
    color: '#B45309',
    bg: '#FEF3C7',
    icon: 'flame',
  },
  Native: {
    label: 'Native',
    color: '#047857',
    bg: '#D1FAE5',
    icon: 'leaf',
  },
  Music: {
    label: 'Music',
    color: '#7C3AED',
    bg: '#F3EEFF',
    icon: 'musical-notes',
  },
  Tech: {
    label: 'Tech',
    color: '#0284C7',
    bg: '#E0F2FE',
    icon: 'hardware-chip',
  },
  Campus: {
    label: 'Campus',
    color: '#4F46E5',
    bg: '#EEF2FF',
    icon: 'sparkles',
  },
};

export const FESTIVAL_CATEGORIES: FestivalCategory[] = [
  'Cultural',
  'Traditional',
  'Native',
  'Music',
  'Tech',
  'Campus',
];

export const EVENT_CATEGORY_META: Record<EventCategory, CategoryMeta> = {
  Cultural: {
    label: 'Cultural',
    color: '#E11D48',
    bg: '#FFE4E6',
    icon: 'color-palette',
  },
  Traditional: {
    label: 'Traditional',
    color: '#B45309',
    bg: '#FEF3C7',
    icon: 'flame',
  },
  Native: {
    label: 'Native',
    color: '#047857',
    bg: '#D1FAE5',
    icon: 'leaf',
  },
  Music: {
    label: 'Music',
    color: '#7C3AED',
    bg: '#F3EEFF',
    icon: 'musical-notes',
  },
  Tech: {
    label: 'Tech',
    color: '#0284C7',
    bg: '#E0F2FE',
    icon: 'hardware-chip',
  },
  Food: {
    label: 'Food',
    color: '#D97706',
    bg: '#FEF3C7',
    icon: 'fast-food',
  },
  Workshop: {
    label: 'Workshop',
    color: '#059669',
    bg: '#D1FAE5',
    icon: 'construct',
  },
  Social: {
    label: 'Social',
    color: '#DB2777',
    bg: '#FCE7F3',
    icon: 'people',
  },
};

export const EVENT_CATEGORIES: EventCategory[] = [
  'Cultural',
  'Traditional',
  'Native',
  'Music',
  'Tech',
  'Food',
  'Workshop',
  'Social',
];

export const EXPENSE_CATEGORY_META: Record<
  ExpenseCategory,
  {
    label: string;
    color: string;
    bg: string;
    icon: 'ticket' | 'fast-food' | 'bus' | 'bag-handle' | 'ellipsis-horizontal';
  }
> = {
  Tickets: {
    label: 'Tickets',
    color: '#FF5A36',
    bg: '#FFF0EC',
    icon: 'ticket',
  },
  Food: {
    label: 'Food & Drinks',
    color: '#D97706',
    bg: '#FEF3C7',
    icon: 'fast-food',
  },
  Transport: {
    label: 'Transport',
    color: '#0284C7',
    bg: '#E0F2FE',
    icon: 'bus',
  },
  Merch: {
    label: 'Merch & Gear',
    color: '#7C3AED',
    bg: '#F3EEFF',
    icon: 'bag-handle',
  },
  Other: {
    label: 'Other',
    color: '#57534E',
    bg: '#F3EEE6',
    icon: 'ellipsis-horizontal',
  },
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Tickets',
  'Food',
  'Transport',
  'Merch',
  'Other',
];

export const CHECKLIST_GROUP_META: Record<
  ChecklistGroup,
  {
    label: string;
    color: string;
    icon: 'id-card' | 'shirt' | 'people' | 'sparkles';
  }
> = {
  Essentials: {
    label: 'Essentials',
    color: '#FF5A36',
    icon: 'id-card',
  },
  Outfit: {
    label: 'Outfit & Comfort',
    color: '#4F46E5',
    icon: 'shirt',
  },
  Group: {
    label: 'Group Prep',
    color: '#059669',
    icon: 'people',
  },
  Custom: {
    label: 'Custom',
    color: '#D97706',
    icon: 'sparkles',
  },
};

export const CHECKLIST_GROUPS: ChecklistGroup[] = [
  'Essentials',
  'Outfit',
  'Group',
  'Custom',
];

export const shadowCard = {
  shadowColor: '#2C1F14',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.06,
  shadowRadius: 10,
  elevation: 2,
};

export const shadowFloating = {
  shadowColor: '#FF5A36',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.28,
  shadowRadius: 12,
  elevation: 6,
};
