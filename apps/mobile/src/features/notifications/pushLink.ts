// Адрес из push: открываем только пути внутри приложения. Всё остальное (чужие сайты, «//», схемы) отбрасываем
export function safePushPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value.length < 1 || value.length > 500) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  // Обратная косая черта и управляющие символы браузеры понимают как «//» или перевод строки
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return null;
  return value;
}
