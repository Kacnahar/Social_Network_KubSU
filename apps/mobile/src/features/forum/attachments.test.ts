import { describe, expect, it } from 'vitest';
import { t } from '../../i18n';
import { ATTACHMENTS_MAX, attachmentsPreview, fileAttachment, fileKind, formatSize, imageAttachment, roomLeft, fileProblem, fromServer, mimeOf, type Attachment } from './attachments';

describe('вложения форума', () => {
  it('определяет тип файла по расширению, а если его нет — по mime', () => {
    expect(fileKind('Конспект.PDF')).toBe('pdf');
    expect(fileKind('отчёт.docx')).toBe('doc');
    expect(fileKind('таблица.xlsx')).toBe('xls');
    expect(fileKind('архив.zip')).toBe('zip');
    expect(fileKind('данные.bin')).toBe('other');
    expect(fileKind('без_расширения', 'application/pdf')).toBe('pdf');
    expect(fileKind('без_расширения')).toBe('other');
  });

  it('форматирует размер', () => {
    expect(formatSize(0)).toBe('');
    expect(formatSize(512)).toBe('512 Б');
    expect(formatSize(482 * 1024)).toBe('482 КБ');
    expect(formatSize(1.4 * 1024 * 1024)).toBe('1,4 МБ');
    expect(formatSize(25 * 1024 * 1024)).toBe('25 МБ');
  });

  it('не даёт прикрепить больше четырёх', () => {
    expect(ATTACHMENTS_MAX).toBe(4);
    expect(roomLeft([])).toBe(4);
    expect(roomLeft(new Array(3).fill(0))).toBe(1);
    expect(roomLeft(new Array(6).fill(0))).toBe(0);
  });

  it('собирает вложения из ответа выбора и описывает их', () => {
    const photo = imageAttachment({ uri: 'file:///a.jpg', fileSize: 1000 });
    const pdf = fileAttachment({ uri: 'file:///b.pdf', name: 'Билеты.pdf', size: 2048 });
    expect(photo).toMatchObject({ kind: 'image', name: 'Фото', size: 1000 });
    expect(pdf).toMatchObject({ kind: 'file', name: 'Билеты.pdf' });
    expect(attachmentsPreview([photo])).toBe('Фото');
    expect(attachmentsPreview([photo, imageAttachment({ uri: 'x' })])).toBe('Фото: 2');
    expect(attachmentsPreview([pdf])).toBe('Файл: Билеты.pdf');
    expect(attachmentsPreview([photo, pdf])).toBe('Вложения: 2');
  });

  it('тип файла: по устройству или по расширению; неподходящий и больше 10 МБ — с причиной', () => {
    expect(mimeOf({ name: 'Конспект.PDF' })).toBe('application/pdf');
    expect(mimeOf({ name: 'x', mime: 'text/plain' })).toBe('text/plain');
    expect(mimeOf({ name: 'видео.mp4', mime: 'video/mp4' })).toBeNull();
    expect(fileProblem({ name: 'a.docx', size: 1000 })).toBeNull();
    expect(fileProblem({ name: 'a.exe', size: 1000 })).toBe(t('catalog.forum.composer.fileType'));
    expect(fileProblem({ name: 'a.pdf', size: 11 * 1024 * 1024 })).toBe(t('catalog.forum.composer.fileTooBig'));
  });

  it('вложения с сервера: фото по адресу, файл с номером для скачивания', () => {
    expect(fromServer({ kind: 'file', fileId: 'f1', name: 'a.pdf', size: 5, mime: 'application/pdf' }, 0)).toMatchObject({ kind: 'file', fileId: 'f1', name: 'a.pdf', size: 5 });
    expect(fromServer({ kind: 'photo', url: '/v1/media/p1', width: 1, height: 1 }, 0)).toMatchObject({ kind: 'image' });
  });
});
