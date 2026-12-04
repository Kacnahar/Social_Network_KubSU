import { describe, expect, it } from 'vitest';
import { ATTACHMENTS_MAX, attachmentsPreview, fileAttachment, fileKind, formatSize, imageAttachment, roomLeft, uploadAttachment, type Attachment } from './attachments';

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

  it('не даёт прикрепить больше десяти', () => {
    expect(roomLeft([])).toBe(ATTACHMENTS_MAX);
    expect(roomLeft(new Array(7).fill(0))).toBe(3);
    expect(roomLeft(new Array(12).fill(0))).toBe(0);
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

  it('заглушка загрузки возвращает то же вложение', async () => {
    const item: Attachment = { id: '1', kind: 'file', uri: 'u', name: 'n', size: 1 };
    await expect(uploadAttachment(item)).resolves.toBe(item);
  });
});
