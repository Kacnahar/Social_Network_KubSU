import type { ReactElement } from 'react';
import { t } from '../../i18n';
import { DOCS } from './settingsContent';
import { DeleteAccountPage, EmailChangePage, PasswordPage } from './AccountPages';
import { DocPage, SocialsPage, WhatsNewPage } from './AboutBody';
import { LoginHistoryPage, SessionsPage } from './PrivacyBody';
import { SupportForm } from './SupportPages';
import { TranslateLanguagePage } from './TranslateBody';

// Вложенные экраны настроек (`app/settings/more/[page].tsx`): заголовок и содержимое по ключу страницы
type PageDef = { title: string; render: () => ReactElement };

// Заголовки — геттеры: перевод берётся при открытии экрана, а не при запуске
const PAGES: Record<string, PageDef> = {
  email: { get title() { return t('settings.pages.email'); }, render: () => <EmailChangePage /> },
  password: { get title() { return t('settings.pages.password'); }, render: () => <PasswordPage /> },
  'delete-account': { get title() { return t('settings.pages.deleteAccount'); }, render: () => <DeleteAccountPage /> },
  'translate-language': { get title() { return t('settings.pages.translateLanguage'); }, render: () => <TranslateLanguagePage /> },
  'login-history': { get title() { return t('settings.pages.loginHistory'); }, render: () => <LoginHistoryPage /> },
  sessions: { get title() { return t('settings.pages.sessions'); }, render: () => <SessionsPage /> },
  support: { get title() { return t('settings.pages.support'); }, render: () => <SupportForm kind="support" /> },
  report: { get title() { return t('settings.pages.report'); }, render: () => <SupportForm kind="report" /> },
  'whats-new': { get title() { return t('settings.pages.whatsNew'); }, render: () => <WhatsNewPage /> },
  socials: { get title() { return t('settings.pages.socials'); }, render: () => <SocialsPage /> },
};
for (const id of Object.keys(DOCS)) PAGES[`doc-${id}`] = { get title() { return DOCS[id]?.title ?? ''; }, render: () => <DocPage id={id} /> };

export const settingsPage = (key: string | undefined): PageDef | undefined => (key ? PAGES[key] : undefined);
