import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { ForumCategory } from './forum';

// Тонкие линейные иконки разделов форума (линия 1,8 px, как остальные иконки приложения)
const W = 1.8;

export function SectionIcon({ category, color, size = 24 }: { category: ForumCategory; color: string; size?: number }) {
  const line = { stroke: color, strokeWidth: W, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {category === 'study' ? (
        <>
          <Path d="M4 5.5C6.5 4.5 9.5 4.7 12 6.5C14.5 4.7 17.5 4.5 20 5.5V18.5C17.5 17.5 14.5 17.7 12 19.5C9.5 17.7 6.5 17.5 4 18.5Z" {...line} />
          <Path d="M12 6.5V19.5" {...line} />
        </>
      ) : null}
      {category === 'dorm' ? (
        <>
          <Path d="M3.5 11L12 4L20.5 11" {...line} />
          <Path d="M6 9.5V20H18V9.5" {...line} />
          <Path d="M10 20V14.5H14V20" {...line} />
        </>
      ) : null}
      {category === 'faculty' ? (
        <>
          <Path d="M3 9L12 4L21 9Z" {...line} />
          <Path d="M6 11.5V17.5M10 11.5V17.5M14 11.5V17.5M18 11.5V17.5" {...line} />
          <Path d="M4 20H20" {...line} />
        </>
      ) : null}
      {category === 'questions' ? (
        <>
          <Circle cx={12} cy={12} r={8.5} {...line} />
          <Path d="M9.6 9.6C9.6 8.2 10.6 7.4 12 7.4C13.4 7.4 14.4 8.3 14.4 9.5C14.4 11.3 12 11.4 12 13.3" {...line} />
          <Circle cx={12} cy={16.4} r={0.6} stroke={color} strokeWidth={1.2} fill={color} />
        </>
      ) : null}
      {category === 'jobs' ? (
        <>
          <Rect x={4} y={8} width={16} height={11.5} rx={2.2} {...line} />
          <Path d="M9 8V6.6C9 5.7 9.7 5 10.6 5H13.4C14.3 5 15 5.7 15 6.6V8" {...line} />
          <Path d="M4 13.2H20" {...line} />
        </>
      ) : null}
      {category === 'offtopic' ? (
        <>
          <Path d="M5 9.5H16V15C16 17.2 14.2 19 12 19H9C6.8 19 5 17.2 5 15Z" {...line} />
          <Path d="M16 10.5H17.4C18.8 10.5 19.9 11.6 19.9 13C19.9 14.4 18.8 15.5 17.4 15.5H16" {...line} />
          <Path d="M8.5 3.8V6.4M12 3.8V6.4" {...line} />
        </>
      ) : null}
    </Svg>
  );
}

export function PinIcon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 4H15L14 10L17.5 13.5H6.5L10 10Z" stroke={color} strokeWidth={W + 0.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M12 13.5V20" stroke={color} strokeWidth={W + 0.4} strokeLinecap="round" />
    </Svg>
  );
}

export function TickIcon({ color, size = 12 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4.5 12.5L10 18L19.5 6.5" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

// Скрепка «прикрепить»: тонкая линия, без фона
export function PaperclipIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M21.4 11.05L12.2 20.24a6 6 0 0 1-8.49-8.49L12.9 2.56a4 4 0 0 1 5.66 5.66L9.36 17.41a2 2 0 0 1-2.83-2.83l8.49-8.48" stroke={color} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
