// Файлы (не фото) во вложениях: личные сообщения и форум. Тип проверяется по содержимому, имя очищается,
// расширение имени приводится к настоящему типу. Общее для модулей, поэтому в ядре.

import { MESSAGE_FILE_NAME_MAX } from '@app/shared';

// Тип файла проверяем по содержимому, а не только по заявленному: под видом PDF не пройдёт страница со скриптом
export function matchesType(data: Buffer, mime: string): boolean {
  const starts = (...bytes: number[]) => bytes.every((byte, index) => data[index] === byte);
  switch (mime) {
    case 'application/pdf':
      return starts(0x25, 0x50, 0x44, 0x46);
    case 'application/zip':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return starts(0x50, 0x4b, 0x03, 0x04);
    case 'application/msword':
    case 'application/vnd.ms-excel':
    case 'application/vnd.ms-powerpoint':
      return starts(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1);
    case 'text/plain':
      return !data.includes(0) && Buffer.from(data.toString('utf8'), 'utf8').equals(data);
    default:
      return false;
  }
}

export function cleanFileName(raw: string | undefined): string {
  const base = (raw ?? '').split(/[\\/]/).pop() ?? '';
  // Без управляющих символов и «невидимых» знаков направления текста (ими маскируют расширение)
  const clean = base.replace(/[\u0000-\u001f\u007f‪-‮⁦-⁩]/g, '').trim().slice(0, MESSAGE_FILE_NAME_MAX);
  return clean || 'file';
}

// Расширение имени — по настоящему типу файла: текст с HTML внутри не сохранится как «invoice.html»
const TYPE_EXTENSIONS: Record<string, readonly string[]> = {
  'application/pdf': ['pdf'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.ms-excel': ['xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'application/vnd.ms-powerpoint': ['ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['pptx'],
  'application/zip': ['zip'],
  'text/plain': ['txt'],
};
export function nameForType(name: string, mime: string): string {
  const allowed = TYPE_EXTENSIONS[mime];
  if (!allowed) return name;
  const dot = name.lastIndexOf('.');
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
  if (allowed.includes(extension)) return name;
  return `${(dot > 0 ? name.slice(0, dot) : name).slice(0, MESSAGE_FILE_NAME_MAX - 6)}.${allowed[0]}`;
}
