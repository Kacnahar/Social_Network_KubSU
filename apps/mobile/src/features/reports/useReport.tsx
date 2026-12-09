import { useState } from 'react';
import { t } from '../../i18n';
import { useSignedIn } from '../../lib/session';
import { useFail } from '../../lib/useFail';
import { showToast } from '../../ui/toastStore';
import { ReportDialog } from '../posts/ReportDialog';
import { sendReport, type ReportTarget } from './api';

// Окно «Пожаловаться» (то же, что у постов) с отправкой на сервер. «Спасибо» — только после ответа сервера,
// ошибка (в том числе «Слишком часто, попробуйте позже») — в самом окне
export function useReport(): { open: (target: ReportTarget) => void; dialog: React.ReactNode } {
  const { token } = useSignedIn();
  const fail = useFail();
  const [target, setTarget] = useState<ReportTarget | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (reason: string, details: string) => {
    if (!target) return;
    setError(null);
    setLoading(true);
    try {
      await sendReport(token, target, details ? { reason, details } : { reason });
      setTarget(null);
      showToast(t('feed.comments.thanks'));
    } catch (caught) {
      setError(await fail(caught));
    } finally {
      setLoading(false);
    }
  };

  return {
    open: (next) => {
      setError(null);
      setTarget(next);
    },
    dialog: (
      <ReportDialog
        visible={target !== null}
        question={target ? t(`feed.report.question_${target.kind}`) : undefined}
        loading={loading}
        error={error}
        onSend={(_text, parts) => void send(parts.reason, parts.details)}
        onCancel={() => setTarget(null)}
      />
    ),
  };
}
