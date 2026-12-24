/**
 * Local calendar date helpers (YYYY-MM-DD) to keep watering intervals immune
 * to UTC / timezone boundary shifts.
 */

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, days: number): string {
  const date = parseLocalDate(dateKey);
  date.setDate(date.getDate() + days);
  return toLocalDateKey(date);
}

/** Returns signed integer days: targetKey - baseKey */
export function diffDays(baseKey: string, targetKey: string): number {
  const base = parseLocalDate(baseKey);
  const target = parseLocalDate(targetKey);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((target.getTime() - base.getTime()) / msPerDay);
}

export function pluralizeDays(count: number): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return `${abs} день`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${abs} дні`;
  return `${abs} днів`;
}

export function pluralizeShortDays(count: number): string {
  return `${Math.abs(count)} дн.`;
}

export function pluralizeTasks(count: number): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return `${abs} справа`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${abs} справи`;
  return `${abs} справ`;
}

export function pluralizePlants(count: number): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return `${abs} рослина`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${abs} рослини`;
  return `${abs} рослин`;
}

const UK_WEEKDAYS_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const UK_MONTHS_GENITIVE = [
  'січня',
  'лютого',
  'березня',
  'квітня',
  'травня',
  'червня',
  'липня',
  'серпня',
  'вересня',
  'жовтня',
  'листопада',
  'грудня',
];

export function formatWeekdayShort(dateKey: string): string {
  const date = parseLocalDate(dateKey);
  return UK_WEEKDAYS_SHORT[date.getDay()];
}

export function formatDayNumber(dateKey: string): string {
  const date = parseLocalDate(dateKey);
  return String(date.getDate());
}

export function formatUkrainianFullDate(dateKey: string): string {
  const today = toLocalDateKey();
  const delta = diffDays(today, dateKey);
  const date = parseLocalDate(dateKey);
  const dayMonth = `${date.getDate()} ${UK_MONTHS_GENITIVE[date.getMonth()]}`;

  if (delta === 0) return `Сьогодні, ${dayMonth}`;
  if (delta === 1) return `Завтра, ${dayMonth}`;
  if (delta === -1) return `Вчора, ${dayMonth}`;
  return `${UK_WEEKDAYS_SHORT[date.getDay()]}, ${dayMonth}`;
}

export function formatDueLabel(dueDate: string, referenceDate: string = toLocalDateKey()): string {
  const delta = diffDays(referenceDate, dueDate);
  if (delta < 0) return `Прострочено на ${pluralizeShortDays(delta)}`;
  if (delta === 0) return 'Сьогодні';
  if (delta === 1) return 'Завтра';
  return `Через ${pluralizeDays(delta)}`;
}

export function formatTimeFromIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('uk-UA', {hour: '2-digit', minute: '2-digit'});
}

/**
 * Compresses a user-selected image File into a compact JPEG data URL
 * suitable for offline localStorage persistence.
 */
export function compressImageToDataUrl(file: File, maxWidth = 640, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не вдалося прочитати файл зображення.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Файл не є коректним зображенням.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Помилка обробки зображення.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
