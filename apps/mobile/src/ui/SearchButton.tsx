import { Pressable, StyleSheet } from 'react-native';
import { SearchIcon } from './icons';
import { useColors } from './theme';

// Кнопка поиска в шапке: тонкая лупа без фона и рамки, область нажатия 44 px
export function SearchButton({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.button, { opacity: pressed ? 0.4 : 1 }]}>
      <SearchIcon color={colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
