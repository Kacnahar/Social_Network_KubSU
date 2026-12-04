// Что записать в историю входов: понятное название устройства и IP со скрытой половиной.
// Полный IP нигде не храним.

export function deviceName(userAgent: string | undefined): string {
  const ua = userAgent ?? '';
  const system = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'Mac'
          : /Windows/.test(ua)
            ? 'Windows'
            : /Linux/.test(ua)
              ? 'Linux'
              : null;
  // Приложение (не браузер) присылает адрес без названия браузера: Expo, okhttp на Android, CFNetwork на iPhone
  const app = /Expo|okhttp|CFNetwork|Darwin\//.test(ua) && !/Mozilla/.test(ua);
  const browser = app
    ? 'приложение'
    : /Edg\//.test(ua)
      ? 'Edge'
      : /YaBrowser/.test(ua)
        ? 'Яндекс Браузер'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Chrome\//.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : null;
  if (!system && !browser) return 'Неизвестное устройство';
  return [system, browser].filter(Boolean).join(' · ');
}

export function maskIp(ip: string | undefined): string {
  if (!ip) return 'IP неизвестен';
  const v4 = ip.replace(/^::ffff:/, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(v4)) return `${v4.split('.').slice(0, 2).join('.')}.*.*`;
  if (ip.includes(':')) return `${ip.split(':').filter(Boolean).slice(0, 2).join(':')}:*`;
  return 'IP скрыт';
}
