import { View } from 'react-native';
import { useSignedIn } from '../../lib/session';
import { PushCard } from '../../ui/PushCard';
import { Collapsible } from '../ads/Collapsible';
import { PickRow, Section, ToggleRow } from './parts';
import { usePref } from './prefs';
import { NOTIFY_CHOICES, NOTIFY_KINDS, type WhoChoice } from './settingsContent';

const HOURS: readonly { value: string; label: string }[] = Array.from({ length: 24 }, (_, hour) => {
  const label = `${String(hour).padStart(2, '0')}:00`;
  return { value: label, label };
});

// «Уведомления»: кому и о чём сообщать, плюс push, почта и тихий режим. Всё запоминается на устройстве
export function NotificationsBody() {
  const { token } = useSignedIn();
  const [likes, setLikes] = usePref<WhoChoice>('notify.likes', 'all');
  const [comments, setComments] = usePref<WhoChoice>('notify.comments', 'all');
  const [mentions, setMentions] = usePref<WhoChoice>('notify.mentions', 'all');
  const [email, setEmail] = usePref('notify.email', false);
  const [quiet, setQuiet] = usePref('notify.quiet', false);
  const [from, setFrom] = usePref('notify.quietFrom', '22:00');
  const [to, setTo] = usePref('notify.quietTo', '08:00');
  const values = { likes, comments, mentions };
  const setters = { likes: setLikes, comments: setComments, mentions: setMentions };

  return (
    <View>
      <Section title="Взаимодействия">
        {NOTIFY_KINDS.map((kind, index) => (
          <PickRow key={kind.key} title={kind.label} value={values[kind.key]} options={NOTIFY_CHOICES} onChange={setters[kind.key]} last={index === NOTIFY_KINDS.length - 1} />
        ))}
      </Section>
      <Section title="Дополнительно">
        <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
          <PushCard token={token} />
        </View>
        <ToggleRow title="Уведомления на почту" value={email} onChange={setEmail} />
        <ToggleRow title="Тихий режим" note="В это время уведомления не беспокоят" value={quiet} onChange={setQuiet} last={!quiet} />
        <Collapsible show={quiet}>
          <PickRow title="С" value={from} options={HOURS} onChange={setFrom} size="large" />
          <PickRow title="До" value={to} options={HOURS} onChange={setTo} size="large" last />
        </Collapsible>
      </Section>
    </View>
  );
}
