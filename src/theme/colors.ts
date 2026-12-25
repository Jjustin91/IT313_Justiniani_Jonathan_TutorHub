export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  navy: string;
  navyPressed: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  onNavy: string;
  bookedBg: string;
  bookedText: string;
  checkedInBg: string;
  checkedInText: string;
  conflictBg: string;
  conflictBorder: string;
  conflictText: string;
  warningBg: string;
  warningBorder: string;
  warningText: string;
  danger: string;
  dangerBg: string;
  dangerBorder: string;
  reminderBg: string;
  reminderText: string;
  badgeRed: string;
  tabInactive: string;
  tabActive: string;
  inputBg: string;
  shadow: string;
};

export const LIGHT_COLORS: ThemeColors = {
  navy: '#1B1A6B',
  navyPressed: '#141354',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2F8',
  border: '#DCE2EE',
  text: '#111827',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  onNavy: '#FFFFFF',
  bookedBg: '#F59E0B',
  bookedText: '#1F2937',
  checkedInBg: '#DCFCE7',
  checkedInText: '#166534',
  conflictBg: '#FEE2E2',
  conflictBorder: '#FCA5A5',
  conflictText: '#B91C1C',
  warningBg: '#FEF3C7',
  warningBorder: '#F59E0B',
  warningText: '#92400E',
  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',
  reminderBg: '#F59E0B',
  reminderText: '#1F2937',
  badgeRed: '#DC2626',
  tabInactive: '#6B7280',
  tabActive: '#1B1A6B',
  inputBg: '#FFFFFF',
  shadow: '#0F172A',
};

export const DARK_COLORS: ThemeColors = {
  navy: '#252682',
  navyPressed: '#1C1D66',
  background: '#0F1221',
  surface: '#1A1F36',
  surfaceMuted: '#242B47',
  border: '#30395C',
  text: '#F3F4F6',
  textSecondary: '#C7D0E4',
  textMuted: '#94A3B8',
  onNavy: '#FFFFFF',
  bookedBg: '#F59E0B',
  bookedText: '#111827',
  checkedInBg: '#14532D',
  checkedInText: '#BBF7D0',
  conflictBg: '#451A1A',
  conflictBorder: '#991B1B',
  conflictText: '#FCA5A5',
  warningBg: '#422006',
  warningBorder: '#D97706',
  warningText: '#FDE68A',
  danger: '#F87171',
  dangerBg: '#3B181C',
  dangerBorder: '#7F1D1D',
  reminderBg: '#F59E0B',
  reminderText: '#111827',
  badgeRed: '#EF4444',
  tabInactive: '#94A3B8',
  tabActive: '#818CF8',
  inputBg: '#15192D',
  shadow: '#000000',
};
