import { t } from '../i18n';
import { TEST_VERIFIED } from './verification.testData';

// Подтверждённый студент: прошёл проверку, факультет известен. Подтверждённым рядом с именем показывается плашка факультета (галочки нет).
export type Verification = { isVerified: boolean; faculty: string | null };

// TODO backend: isVerified и faculty (короткое сокращение) придут с сервера в данных автора поста, комментария и профиля.
// Пока тестовая таблица по имени — в verification.testData.ts
export function verificationOf(displayName: string | null | undefined): Verification {
  const faculty = displayName ? (TEST_VERIFIED[displayName.trim()] ?? null) : null;
  return { isVerified: faculty !== null, faculty };
}

// Что писать в плашке: только если подтверждён и факультет не пустой
export function badgeFaculty(info: Verification): string | null {
  const faculty = info.faculty?.trim();
  return info.isVerified && faculty ? faculty : null;
}

// Подтверждён ли студент (для рамки у надписи «Студент»)
export const isVerifiedStudent = (displayName: string | null | undefined): boolean => verificationOf(displayName).isVerified;

export const facultyBadgeFor = (displayName: string | null | undefined): string | null => badgeFaculty(verificationOf(displayName));

// Строка под @никнеймом в профиле подтверждённого (название вуза не используем, пока нет разрешения — CLAUDE.md)
export const verifiedLine = (): string => t('profile.verifiedLine');
