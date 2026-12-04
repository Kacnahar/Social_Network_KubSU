import { type StoryVisibility } from '@app/shared';
import Svg, { Circle, Path } from 'react-native-svg';
import { t } from '../../i18n';
import { usePref } from '../settings/prefs';

// Кто видит историю: подписи, значки и запоминание последнего выбора на устройстве
export const VISIBILITY_OPTIONS: readonly { id: StoryVisibility; label: string; hint: string }[] = [
  { id: 'all', get label() { return t('stories.visibility.all'); }, get hint() { return t('stories.visibility.allHint'); } },
  { id: 'students', get label() { return t('stories.visibility.students'); }, get hint() { return t('stories.visibility.studentsHint'); } },
  { id: 'friends', get label() { return t('stories.visibility.friends'); }, get hint() { return t('stories.visibility.friendsHint'); } },
];

export const visibilityLabel = (id: StoryVisibility) => VISIBILITY_OPTIONS.find((option) => option.id === id)?.label ?? t('stories.visibility.friends');

// Последний выбор (по умолчанию «Друзья») подставляется в следующую историю
export const useStoryVisibility = () => usePref<StoryVisibility>('story.visibility', 'friends');

const base = (color: string) => ({ stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

export function VisibilityIcon({ id, color, size = 20 }: { id: StoryVisibility; color: string; size?: number }) {
  if (id === 'all') {
    // Глобус
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={8.5} {...base(color)} />
        <Path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5S14.4 18.1 12 20.5C9.6 18.1 8.4 15.3 8.4 12S9.6 5.9 12 3.5Z" {...base(color)} />
      </Svg>
    );
  }
  if (id === 'students') {
    // Академическая шапочка
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" {...base(color)} />
        <Path d="M6.5 11.8V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.2M21.5 9.5V15" {...base(color)} />
      </Svg>
    );
  }
  // Двое людей
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={9} cy={8.5} r={3.2} {...base(color)} />
      <Path d="M3 19.5c.4-3 2.9-5 6-5s5.6 2 6 5" {...base(color)} />
      <Path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.8c1.9.6 3.2 2.2 3.5 4.7" {...base(color)} />
    </Svg>
  );
}
