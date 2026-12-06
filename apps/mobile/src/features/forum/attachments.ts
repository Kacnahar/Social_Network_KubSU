import { FORUM_ATTACHMENTS_MAX, FORUM_FILE_MAX_BYTES, MESSAGE_FILE_TYPES, type ForumAttachment } from '@app/shared';
import { currentLocale, t } from '../../i18n';
import { mediaUrl, uploadMedia } from '../../lib/api';
import { readPhoto } from '../../lib/photo';
import { uploadForumFile } from './api';

// Вложения сообщений форума по скрепке: фото и файлы. До отправки живут на устройстве, при отправке загружаются на сервер.

export const ATTACHMENTS_MAX = FORUM_ATTACHMENTS_MAX;
export const FILE_MAX_BYTES = FORUM_FILE_MAX_BYTES;
// Какие файлы принимает сервер (для выбора файла)
export const FILE_TYPES: readonly string[] = MESSAGE_FILE_TYPES;

export type FileKind = 'pdf' | 'doc' | 'xls' | 'zip' | 'other';

export type Attachment = {
  id: string;
  kind: 'image' | 'file';
  // Адрес на устройстве (до загрузки) или на сервере (после)
  uri: string;
  name: string;
  // Размер в байтах; 0 — неизвестен
  size: number;
  // Тип файла (для загрузки) и номер файла на сервере (для скачивания)
  mime?: string;
  fileId?: string;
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

export function fileAttachment(asset: { uri: string; name: string; size?: number | null; mimeType?: string | null }): Attachment {
  return { id: attachmentId(), kind: 'file', uri: asset.uri, name: asset.name, size: asset.size ?? 0, ...(asset.mimeType ? { mime: asset.mimeType } : {}) };
}

// Вложение с сервера — в вид для экрана
export function fromServer(item: ForumAttachment, index: number): Attachment {
  return item.kind === 'photo'
    ? { id: `${item.url}-${index}`, kind: 'image', uri: mediaUrl(item.url) as string, name: t('catalog.forum.photo'), size: 0 }
    : { id: item.fileId, kind: 'file', uri: '', name: item.name, size: item.size, mime: item.mime, fileId: item.fileId };
}

// Тип файла по расширению, если устройство его не сообщило
const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  zip: 'application/zip',
  txt: 'text/plain',
};
export function mimeOf(item: Pick<Attachment, 'name' | 'mime'>): string | null {
  if (item.mime && FILE_TYPES.includes(item.mime)) return item.mime;
  const dot = item.name.lastIndexOf('.');
  return MIME_BY_EXT[dot >= 0 ? item.name.slice(dot + 1).toLowerCase() : ''] ?? null;
}

// Почему файл не подойдёт (тип, размер) — или null, если подходит
export function fileProblem(item: Pick<Attachment, 'name' | 'mime' | 'size'>): string | null {
  if (!mimeOf(item)) return t('catalog.forum.composer.fileType');
  if (item.size > FILE_MAX_BYTES) return t('catalog.forum.composer.fileTooBig');
  return null;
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

// Загрузить вложение на сервер: фото — как обычное фото (место съёмки стирается), файл — отдельным запросом.
// Вернёт ссылку для сообщения
export async function uploadAttachment(token: string, attachment: Attachment): Promise<{ kind: 'photo' | 'file'; id: string; name?: string }> {
  if (attachment.kind === 'image') return { kind: 'photo', id: (await uploadMedia(token, 'forum', await readPhoto(attachment.uri))).mediaId };
  const blob = await (await fetch(attachment.uri)).blob();
  const done = await uploadForumFile(token, blob, attachment.name, mimeOf(attachment) ?? 'application/octet-stream');
  return { kind: 'file', id: done.fileId, name: done.name };
}
