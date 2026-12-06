// Автопроверка переводов (файл .mjs: в приложении нет типов Node, а проверке нужен доступ к файлам)
// Проверка переводов: ключи из кода есть в русском; во всех языках тот же набор ключей; нет пустых строк;
// подстановки {{…}} совпадают с русскими; в коде не осталось русского текста (кроме разрешённых мест).

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const localesDir = fileURLToPath(new URL('../src/i18n/locales', import.meta.url));

const flatten = (tree, prefix = '') =>
  Object.entries(tree).reduce((out, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? { ...out, [path]: value } : { ...out, ...flatten(value, path) };
  }, {});

function load(lang) {
  const dir = join(localesDir, lang);
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .reduce((out, file) => ({ ...out, ...flatten(JSON.parse(readFileSync(join(dir, file), 'utf8')), file.replace('.json', '')) }), {});
}

const PLURAL = /_(zero|one|two|few|many|other)$/;
const base = (key) => key.replace(PLURAL, '');
const placeholders = (text) => [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1]).sort();

function codeFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return codeFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });
}

// Где русский текст в коде допустим: тестовые и демо-данные (удалятся после разработки), 3D карта и факультеты
// (решение управляющего — не переводим), адреса и районы, служебные сообщения разработки
const ALLOWED = [
  /^mocks\//,
  /^features\/map3d\//,
  /^features\/profile\/faculties\.ts$/,
  /^features\/devAccounts\//,
  /testData\.ts$/,
  /ads\/fixtures\.ts$/,
  /testPhotos\.ts$/,
  /demoComments\.ts$/,
  /^features\/ads\/(addressSearch|districts?)\.ts$/,
  /^i18n\//,
  /^features\/catalog\/(scheduleExample|weather)\.ts$/,
];

describe('переводы', () => {
  const ru = load('ru');
  const languages = readdirSync(localesDir).filter((name) => statSync(join(localesDir, name)).isDirectory());

  it('нет пустых строк в русском', () => {
    expect(Object.entries(ru).filter(([, value]) => value.trim() === '').map(([key]) => key)).toEqual([]);
  });

  it('все ключи из кода есть в русском', () => {
    const known = new Set(Object.keys(ru).map(base));
    const missing = [];
    for (const file of codeFiles(src)) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/\bt\(\s*['"]([\w.]+)['"]/g)) if (!known.has(match[1])) missing.push(`${relative(src, file)}: ${match[1]}`);
    }
    expect(missing).toEqual([]);
  });

  it('во всех языках тот же набор ключей и те же подстановки', () => {
    for (const lang of languages.filter((name) => name !== 'ru')) {
      const other = load(lang);
      const ruBases = new Set(Object.keys(ru).map(base));
      const otherBases = new Set(Object.keys(other).map(base));
      expect([...ruBases].filter((key) => !otherBases.has(key)), `${lang}: нет ключей`).toEqual([]);
      expect([...otherBases].filter((key) => !ruBases.has(key)), `${lang}: лишние ключи`).toEqual([]);
      for (const [key, value] of Object.entries(other)) {
        expect(value.trim(), `${lang}: пусто ${key}`).not.toBe('');
        const ruValue = ru[key] ?? ru[`${base(key)}_other`] ?? ru[base(key)];
        if (ruValue !== undefined) expect(placeholders(value), `${lang}: подстановки ${key}`).toEqual(placeholders(ruValue));
      }
    }
  });

  it('в коде не осталось русского текста', () => {
    const leftovers = [];
    for (const file of codeFiles(src)) {
      const path = relative(src, file);
      if (ALLOWED.some((rule) => rule.test(path))) continue;
      // Строки между «// i18n:off» и «// i18n:on» — тестовые данные внутри обычного файла
      let off = false;
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (/\/\/ i18n:off/.test(line)) off = true;
          if (/\/\/ i18n:on/.test(line)) off = false;
          if (off) return;
          const code = line.replace(/\/\/.*$/, '').replace(/\{\/\*.*?\*\/\}/g, '');
          if (/^\s*(\*|\/\*)/.test(line)) return;
          if (/['"`>][^'"`<]*[А-Яа-яЁё]/.test(code)) leftovers.push(`${path}:${index + 1}`);
        });
    }
    expect(leftovers).toEqual([]);
  });
});
