import { currentLocale, t } from '../../i18n';

// Вложения сообщений форума: фото и файлы. Сервера для них пока нет — всё живёт в памяти приложения.

export const ATTACHMENTS_MAX = 10;

export type FileKind = 'pdf' | 'doc' | 'xls' | 'zip' | 'other';

export type Attachment = {
  id: string;
  kind: 'image' | 'file';
  // Адрес на устройстве (до загрузки) или на сервере (после)
  uri: string;
  name: string;
  // Размер в байтах; 0 — неизвестен
  size: number;
};

const EXT: Record<string, FileKind> = {
  pdf: 'pdf',
  doc: 'doc',
  docx: 'doc',
  odt: 'doc',
  rtf: 'doc',
  txt: 'doc',
  xls: 'xls',
  xlsx: 'xls',
  ods: 'xls',
  csv: 'xls',
  zip: 'zip',
  rar: 'zip',
  '7z': 'zip',
  gz: 'zip',
};

// Тип файла по расширению (запасной вариант — по mime), чтобы выбрать значок: PDF, DOC, XLS, ZIP или «другое»
export function fileKind(name: string, mime?: string | null): FileKind {
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
  if (EXT[ext]) return EXT[ext];
  const type = (mime ?? '').toLowerCase();
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('word') || type.includes('opendocument.text')) return 'doc';
  if (type.includes('excel') || type.includes('spreadsheet')) return 'xls';
  if (type.includes('zip') || type.includes('compressed')) return 'zip';
  return 'other';
}

export const FILE_KIND_LABEL: Record<FileKind, string> = { pdf: 'PDF', doc: 'DOC', xls: 'XLS', zip: 'ZIP', other: 'FILE' };

// «482 КБ», «1,4 МБ»
export function formatSize(bytes: number): string {
  if (!bytes || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} ${t('catalog.forum.units.b')}`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} ${t('catalog.forum.units.kb')}`;
  const mb = kb / 1024;
  const value = mb < 10 ? new Intl.NumberFormat(currentLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(mb) : String(Math.round(mb));
  return `${value} ${t('catalog.forum.units.mb')}`;
}

// Сколько ещё можно прикрепить
export const roomLeft = (current: readonly unknown[]): number => Math.max(0, ATTACHMENTS_MAX - current.length);

let counter = 0;
export const attachmentId = () => `att-${Date.now()}-${(counter += 1)}`;

export function imageAttachment(asset: { uri: string; fileName?: string | null; fileSize?: number | null }): Attachment {
  return { id: attachmentId(), kind: 'image', uri: asset.uri, name: asset.fileName ?? t('catalog.forum.photo'), size: asset.fileSize ?? 0 };
}

export function fileAttachment(asset: { uri: string; name: string; size?: number | null }): Attachment {
  return { id: attachmentId(), kind: 'file', uri: asset.uri, name: asset.name, size: asset.size ?? 0 };
}

// Короткое описание вложений для цитаты и ответа: «Фото», «3 фото», «Файл: Конспект.pdf»
export function attachmentsPreview(list: readonly Attachment[]): string {
  const images = list.filter((item) => item.kind === 'image').length;
  const files = list.filter((item) => item.kind === 'file');
  if (images > 0 && files.length === 0) return images === 1 ? t('catalog.forum.photo') : t('catalog.forum.photos', { count: images });
  if (images === 0 && files.length === 1) return t('catalog.forum.fileNamed', { name: files[0]?.name ?? '' });
  if (images === 0) return t('catalog.forum.files', { count: files.length });
  return t('catalog.forum.attachments', { count: list.length });
}

// TODO backend: здесь будет настоящая загрузка файла на сервер (запрос ещё не сделан — серверную часть добавит напарник).
// Пока возвращает вложение как есть, адрес остаётся адресом на устройстве.
export async function uploadAttachment(attachment: Attachment): Promise<Attachment> {
  return attachment;
}
