import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as errors from './errors';

// Одна ошибка — один текст. Человек видит текст из перевода приложения (ключ key), а сервер присылает
// русский текст для журнала и старых клиентов. Тест следит, чтобы они совпадали и чтобы у одного ключа
// не было двух разных текстов в разных местах сервера.

const SRC = join(__dirname, '..');
const RU = JSON.parse(readFileSync(join(SRC, '../../mobile/src/i18n/locales/ru/errors.json'), 'utf8')) as Record<string, unknown>;

const textOf = (key: string): unknown => key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), RU);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return name.endsWith('.ts') && !name.endsWith('.test.ts') ? [path] : [];
  });
}

// new ApiError(403, 'forbidden', 'Текст', 'ключ') — в том числе на нескольких строках
const API_ERROR = /ApiError\(\s*\d+,\s*'([a-z_]+)',\s*'([^']+)'(?:,\s*'([^']+)')?/g;

describe('тексты ошибок', () => {
  it('у каждой ошибки сервера текст совпадает с русским переводом приложения', () => {
    const mismatches: string[] = [];
    const seen = new Map<string, string>();
    for (const file of sourceFiles(SRC)) {
      for (const [, code = '', message = '', explicitKey] of readFileSync(file, 'utf8').matchAll(API_ERROR)) {
        const key = explicitKey ?? `common.${code}`;
        if (textOf(key) !== message) mismatches.push(`${relative(SRC, file)}: ${key} — сервер «${message}», приложение «${String(textOf(key))}»`);
        const before = seen.get(key);
        if (before !== undefined && before !== message) mismatches.push(`${key}: два текста — «${before}» и «${message}»`);
        seen.set(key, message);
      }
    }
    expect(mismatches).toEqual([]);
  });

  it('общие тексты из errors.ts есть в переводе', () => {
    for (const value of Object.values(errors)) {
      if (value && typeof value === 'object' && 'key' in value && 'message' in value) {
        expect(textOf(value.key as string), value.key as string).toBe(value.message);
      }
    }
  });

  it('«Файл слишком большой» — только у адресов загрузки', () => {
    expect(errors.isUploadRoute('/v1/media?purpose=avatar')).toBe(true);
    expect(errors.isUploadRoute('/v1/messages/files')).toBe(true);
    expect(errors.isUploadRoute('/v1/profile')).toBe(false);
  });
});
