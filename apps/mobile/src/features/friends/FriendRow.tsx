import type { FriendItem } from '@app/shared';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { t } from '../../i18n';
import { Avatar } from '../../ui/Avatar';
import { DotsIcon } from '../../ui/icons';
import { useAnchor, type Rect } from '../../ui/Popover';
import { radius, type, useColors } from '../../ui/theme';

// Маленькая кнопка в строке: высота 32, скругление radius.control; primary — главное действие, иначе мягкая подложка
export function RowButton({ title, primary = false, onPress, label }: { title: string; primary?: boolean; onPress: () => void; label?: string }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? title}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: primary ? colors.primary : colors.surfaceSecondary, opacity: pressed ? 0.7 : 1 }]}
    >
      <Text numberOfLines={1} style={[type.footnote, styles.buttonText, { color: primary ? colors.onPrimary : colors.textPrimary }]}>{title}</Text>
    </Pressable>
  );
}

type Props = {
  person: FriendItem;
  onOpen: () => void;
  // Друг: «Профиль» и «⋯». Заявка: «Принять» и «Отклонить»
  mode: 'friend' | 'request';
  onMenu?: (rect: Rect) => void;
  onAccept?: () => void;
  onDecline?: () => void;
};

// Строка человека без карточек и теней: аватар, @никнейм жирным, ниже имя серым, справа кнопки
export function FriendRow({ person, onOpen, mode, onMenu, onAccept, onDecline }: Props) {
  const colors = useColors();
  const anchor = useAnchor();
  return (
    <View style={styles.row}>
      {/* Нажатие на аватар и имена открывает профиль; кнопки справа — отдельно, чтобы не вкладывать кнопку в кнопку */}
      <Pressable accessibilityRole="button" accessibilityLabel={t('profile.friends.openProfile', { name: person.displayName })} onPress={onOpen} style={({ pressed }) => [styles.main, { opacity: pressed ? 0.7 : 1 }]}>
        <Avatar avatarUrl={person.avatarUrl} name={person.displayName} size={46} />
        <View style={styles.text}>
          <Text numberOfLines={1} style={[type.subhead, styles.nick, { color: colors.textPrimary }]}>
            {person.displayName}
          </Text>
          {person.username ? (
            <Text numberOfLines={1} style={[type.footnote, { color: colors.textSecondary }]}>
              @{person.username}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {mode === 'friend' ? (
        <>
          <RowButton title={t('profile.friends.profile')} onPress={onOpen} label={t('profile.friends.profileOf', { name: person.displayName })} />
          <Pressable ref={anchor.ref} accessibilityRole="button" accessibilityLabel={t('profile.friends.more', { name: person.displayName })} hitSlop={8} onPress={() => onMenu && anchor.measure(onMenu)} style={({ pressed }) => [styles.more, { opacity: pressed ? 0.5 : 1 }]}>
            <DotsIcon color={colors.textSecondary} />
          </Pressable>
        </>
      ) : (
        <>
          <RowButton primary title={t('profile.friends.accept')} onPress={onAccept ?? (() => undefined)} label={t('profile.friends.acceptOf', { name: person.displayName })} />
          <RowButton title={t('profile.friends.decline')} onPress={onDecline ?? (() => undefined)} label={t('profile.friends.declineOf', { name: person.displayName })} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 66, paddingVertical: 10, paddingHorizontal: 16 },
  main: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 1 },
  nick: { fontWeight: '700' },
  button: { height: 32, flexShrink: 1, maxWidth: 120, paddingHorizontal: 10, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontWeight: '600' },
  more: { width: 28, height: 32, alignItems: 'center', justifyContent: 'center' },
});
