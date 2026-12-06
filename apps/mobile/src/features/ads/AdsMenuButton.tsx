import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AdsIcon, HeartIcon, ProfileIcon } from '../../ui/icons';
import { Popover, PopoverItem, useAnchor, type Rect } from '../../ui/Popover';
import { useColors } from '../../ui/theme';
import { t } from '../../i18n';

// Значок человечка в шапке «Объявлений» (рядом с «+»): меню «Избранное» / «Мои объявления».
// Только значок без фона, как «назад» и «+»; область нажатия 44 px, при нажатии бледнеет
export function AdsMenuButton({ onFavorites, onMine }: { onFavorites: () => void; onMine: () => void }) {
  const colors = useColors();
  const anchor = useAnchor();
  const [at, setAt] = useState<Rect | null>(null);
  const pick = (action: () => void) => {
    setAt(null);
    action();
  };
  return (
    <>
      <View ref={anchor.ref} collapsable={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('ads.menu.open')}
          onPress={() => anchor.measure(setAt)}
          style={({ pressed }) => [styles.button, { opacity: pressed ? 0.4 : 1 }]}
        >
          <ProfileIcon color={colors.textPrimary} />
        </Pressable>
      </View>
      <Popover visible={at !== null} anchor={at} onClose={() => setAt(null)}>
        <PopoverItem first title={t('ads.menu.favorites')} icon={<HeartIcon color={colors.textPrimary} size={20} />} onPress={() => pick(onFavorites)} />
        <PopoverItem title={t('ads.menu.mine')} icon={<AdsIcon color={colors.textPrimary} />} onPress={() => pick(onMine)} />
      </Popover>
    </>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
