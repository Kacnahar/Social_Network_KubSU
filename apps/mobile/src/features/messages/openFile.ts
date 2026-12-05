import { Platform } from 'react-native';
import { t } from '../../i18n';
import { showToast } from '../../ui/toastStore';
import { downloadFile } from './api';

// Открыть файл из переписки. Файл отдаётся только участникам и только со входом,
// поэтому в браузере скачиваем байты и сохраняем их под исходным именем.
// В приложении на телефоне сохранить файл пока нечем (нужен пакет expo-file-system) — говорим об этом.
export async function openMessageFile(token: string, fileId: string, name: string): Promise<void> {
  if (Platform.OS !== 'web') {
    showToast(t('messages.file.webOnly'));
    return;
  }
  try {
    const blob = await downloadFile(token, fileId);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  } catch (caught) {
    showToast(caught instanceof Error ? caught.message : t('messages.file.downloadError'));
  }
}
