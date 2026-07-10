import { DateTime } from 'luxon';

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '-';
  const date = DateTime.fromISO(dateString);
  if (!date.isValid) return dateString;

  return date.toFormat('dd.MM.yyyy, HH:mm');
}
