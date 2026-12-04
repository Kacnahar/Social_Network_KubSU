// Чистая логика админки: подписи карточек и сроков (без React, чтобы проверять тестами)
import { banDateTimeText } from '../../lib/banText';
import { ADMIN_ACCOUNT_BAN_MAX_DAYS, ADMIN_ROOMS_BAN_MAX_DAYS, type AdminPostReport, type AdminRoomReport, type PostPhoto } from '@app/shared';
import { t } from '../../i18n';

export const MAX_PREVIEW_PHOTOS = 3;

const dayOptions = (max: number) =>
  ([1, 7, 30] as const).filter((days) => days <= max).map((days) => ({
    value: String(days),
    get label() {
      return t('admin.days', { count: days });
    },
  }));

// Сроки закрытия входа; не больше предела сервера
export const BAN_DAY_OPTIONS = dayOptions(ADMIN_ROOMS_BAN_MAX_DAYS);
export const ACCOUNT_BAN_DAY_OPTIONS = dayOptions(ADMIN_ACCOUNT_BAN_MAX_DAYS);

export const offenderBannedText = (bannedUntil: string): string => t('admin.offenderBanned', { date: banDateTimeText(bannedUntil) });

export const postReportTitle = (targetType: AdminPostReport['targetType']): string =>
  targetType === 'post' ? t('admin.reportOnPost') : t('admin.reportOnComment');

export const reportsOnTargetNote = (count: number): string | null => (count > 1 ? t('admin.reportsOnTarget', { count }) : null);

export const postReporterLabel = (reporter: AdminPostReport['reporter']): string =>
  t('admin.reportedBy', { name: reporter ? reporter.displayName : t('admin.accountDeleted') });

export const resolutionLabel = (resolution: AdminPostReport['resolution']): string =>
  resolution === 'removed' ? t('admin.resolutionRemoved') : t('admin.resolutionDismissed');

// Сколько фото показать миниатюрами и сколько осталось за кадром
export function photoPreview(photos: PostPhoto[]): { shown: PostPhoto[]; more: number } {
  return { shown: photos.slice(0, MAX_PREVIEW_PHOTOS), more: Math.max(0, photos.length - MAX_PREVIEW_PHOTOS) };
}

export const roomTargetLabel = (target: AdminRoomReport['target']): string =>
  t('admin.roomTarget', { name: target ? (target.nickname ?? t('admin.noNickname')) : t('admin.notSpecified') });

export const roomReporterLabel = (reporter: AdminRoomReport['reporter']): string =>
  t('admin.roomReporter', { name: reporter ? (reporter.nickname ?? t('admin.noNickname')) : t('admin.accountDeleted') });

export const blockedUntilText = (blockedUntil: string): string => t('admin.roomsBlockedUntil', { date: banDateTimeText(blockedUntil) });

export const logSubline = (entry: { adminLabel: string; byMe: boolean }, when: string): string =>
  `${entry.adminLabel}${entry.byMe ? ` · ${t('admin.you')}` : ''} · ${when}`;
