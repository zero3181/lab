import { addMonths, differenceInCalendarDays, format, parseISO } from 'date-fns';

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function getMaturityDate(startDateISO: string, termMonths: number): Date {
  return addMonths(parseISO(startDateISO), termMonths);
}

export function getMaturityDateISO(startDateISO: string, termMonths: number): string {
  return toISODate(getMaturityDate(startDateISO, termMonths));
}

export function getDDay(maturityDateISO: string): number {
  return differenceInCalendarDays(parseISO(maturityDateISO), new Date());
}

export function formatDateKorean(iso: string): string {
  return format(parseISO(iso), 'yyyy.MM.dd');
}

export function formatYearMonth(iso: string): string {
  return format(parseISO(iso), 'yyyy년 M월');
}
