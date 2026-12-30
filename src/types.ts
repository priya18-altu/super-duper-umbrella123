export type EventCategory =
  | 'Cultural'
  | 'Traditional'
  | 'Native'
  | 'Music'
  | 'Tech'
  | 'Food'
  | 'Workshop'
  | 'Social';

export type FestivalCategory =
  | 'Cultural'
  | 'Traditional'
  | 'Native'
  | 'Music'
  | 'Tech'
  | 'Campus';

export type RsvpStatus = 'none' | 'interested' | 'going';

export interface FestivalEvent {
  id: string;
  title: string;
  festivalName: string;
  category: EventCategory;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm (24h) */
  startTime: string;
  /** HH:mm (24h) */
  endTime: string;
  venue: string;
  price: number;
  rsvp: RsvpStatus;
  notes: string;
  friendsCount: number;
}

export type ExpenseCategory =
  | 'Tickets'
  | 'Food'
  | 'Transport'
  | 'Merch'
  | 'Other';

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  /** YYYY-MM-DD */
  date: string;
  note: string;
  linkedEventId?: string;
}

export type ChecklistGroup = 'Essentials' | 'Outfit' | 'Group' | 'Custom';

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  group: ChecklistGroup;
  festivalName?: string;
  done: boolean;
}

export interface StudentProfile {
  studentName: string;
  campusName: string;
  activeFestivalName: string;
  /** YYYY-MM-DD */
  activeFestivalDate: string;
  budgetLimit: number;
  currencySymbol: string;
}

export type FestivalImageKey =
  | 'aura'
  | 'heritage'
  | 'byteforge'
  | 'native'
  | 'palette'
  | 'neon';

export interface Festival {
  id: string;
  name: string;
  category: FestivalCategory;
  tagline: string;
  description: string;
  imageKey?: FestivalImageKey;
  campus: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
  themeColor: string;
  accentColor: string;
  icon:
    | 'sparkles'
    | 'musical-notes'
    | 'hardware-chip'
    | 'color-palette'
    | 'flame'
    | 'leaf'
    | 'planet';
  history: string;
  importance: string;
  traditions: string[];
  celebrations: string[];
  culturalTip: string;
  isCustom?: boolean;
}

export interface RegisteredUser {
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt?: string;
  registeredAt: string;
}

export interface PlanivaState {
  profile: StudentProfile;
  user: RegisteredUser | null;
  isAuthenticated: boolean;
  festivals: Festival[];
  events: FestivalEvent[];
  expenses: ExpenseItem[];
  checklist: ChecklistItem[];
}

export type TabKey = 'home' | 'dashboard' | 'schedule' | 'budget' | 'checklist';
