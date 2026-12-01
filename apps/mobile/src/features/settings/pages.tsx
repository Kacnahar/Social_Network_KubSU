import type { ReactElement } from 'react';
import { DOCS } from './settingsContent';
import { DeleteAccountPage, EmailChangePage, PasswordPage } from './AccountPages';
import { DocPage, SocialsPage, WhatsNewPage } from './AboutBody';
import { LoginHistoryPage, SessionsPage, TwoFactorPage } from './PrivacyBody';
import { SupportForm } from './SupportPages';
import { TranslateLanguagePage } from './TranslateBody';

// Вложенные экраны настроек (`app/settings/more/[page].tsx`): заголовок и содержимое по ключу страницы
type PageDef = { title: string; render: () => ReactElement };

const PAGES: Record<string, PageDef> = {
  email: { title: 'Электронная почта', render: () => <EmailChangePage /> },
  password: { title: 'Изменение пароля', render: () => <PasswordPage /> },
  'delete-account': { title: 'Удаление аккаунта', render: () => <DeleteAccountPage /> },
  'translate-language': { title: 'Язык перевода', render: () => <TranslateLanguagePage /> },
  'two-factor': { title: 'Двухфакторная аутентификация', render: () => <TwoFactorPage /> },
  sessions: { title: 'Активные сеансы', render: () => <SessionsPage /> },
  'login-history': { title: 'История входов', render: () => <LoginHistoryPage /> },
  support: { title: 'Написать в поддержку', render: () => <SupportForm kind="support" /> },
  report: { title: 'Сообщить о проблеме', render: () => <SupportForm kind="report" /> },
  'whats-new': { title: 'Что нового', render: () => <WhatsNewPage /> },
  socials: { title: 'Наши соцсети', render: () => <SocialsPage /> },
};
for (const [id, doc] of Object.entries(DOCS)) PAGES[`doc-${id}`] = { title: doc.title, render: () => <DocPage id={id} /> };

export const settingsPage = (key: string | undefined): PageDef | undefined => (key ? PAGES[key] : undefined);
