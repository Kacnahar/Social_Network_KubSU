import {
  NICKNAME_CHANGE_INTERVAL_DAYS,
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  NICKNAME_PROBLEM_TEXT,
  checkNickname,
  type RoomPersonaResponse,
} from '@app/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { t } from '../../i18n';
import { setNickname } from '../../features/rooms/api';
import { usePersona } from '../../features/rooms/usePersona';
import { ApiError } from '../../lib/api';
import { useSession, useSignedIn } from '../../lib/session';
import { Body, Button, Card, ErrorText, Field, LoadingScreen, Screen, Title } from '../../ui/components';

export default function NicknameScreen() {
  const { forgetSession } = useSession();
  const { token } = useSignedIn();
  const { status, persona, reload, setPersona } = usePersona(token, () => void forgetSession());

  if (status === 'loading') return <LoadingScreen />;
  if (status === 'error' || !persona) {
    return (
      <Screen>
        <Title>{t('rooms.nickname.title')}</Title>
        <Body muted>{t('rooms.call.loadFailed')}</Body>
        <Button title={t('common.tryAgain')} onPress={reload} />
      </Screen>
    );
  }
  return <NicknameForm token={token} nicknameNow={persona.nickname} setPersona={setPersona} />;
}

function NicknameForm({
  token,
  nicknameNow,
  setPersona,
}: {
  token: string;
  nicknameNow: string | null;
  setPersona: (persona: RoomPersonaResponse) => void;
}) {
  const router = useRouter();
  const { forgetSession } = useSession();

  const [nickname, setNicknameText] = useState(nicknameNow ?? '');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isChange] = useState(nicknameNow !== null);

  const problem = checkNickname(nickname);
  // «Занято» для служебных имён говорит сервер, чтобы не раскрывать их список
  const localError = touched && problem && problem !== 'reserved' ? NICKNAME_PROBLEM_TEXT[problem] : null;

  const submit = async () => {
    setTouched(true);
    if (problem && problem !== 'reserved') return;
    setError(null);
    setLoading(true);
    try {
      setPersona(await setNickname(token, nickname));
      router.dismissTo('/voice');
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === 'unauthorized') {
        await forgetSession();
        return;
      }
      setError(caught instanceof Error ? caught.message : t('common.somethingWrong'));
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title>{isChange ? t('rooms.nickname.titleChange') : t('rooms.nickname.titleNew')}</Title>
      <Body muted>{t('rooms.nickname.intro')}</Body>
      <Body muted>{t('rooms.nickname.voice')}</Body>

      <Card>
        <Field
          label={t('rooms.nickname.label')}
          value={nickname}
          onChangeText={(text) => {
            setNicknameText(text);
            setError(null);
          }}
          onBlur={() => setTouched(true)}
          maxLength={NICKNAME_MAX_LENGTH + 10}
          placeholder={t('rooms.nickname.placeholder')}
          hint={t('rooms.nickname.hint', { min: NICKNAME_MIN_LENGTH, max: NICKNAME_MAX_LENGTH })}
          error={localError}
          returnKeyType="done"
          onSubmitEditing={submit}
          autoFocus
        />
        <Body muted>{t('rooms.nickname.changeLater', { count: NICKNAME_CHANGE_INTERVAL_DAYS })}</Body>
        <ErrorText>{error}</ErrorText>
        <Button title={t('common.save')} onPress={submit} loading={loading} />
      </Card>

      {isChange ? (
        <Button variant="plain" title={t('common.cancel')} onPress={() => router.dismissTo('/voice')} disabled={loading} />
      ) : (
        <Button variant="plain" title={t('common.back')} onPress={() => router.dismissTo('/voice')} disabled={loading} />
      )}
    </Screen>
  );
}
