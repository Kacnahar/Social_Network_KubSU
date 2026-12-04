import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Мини-иконки разделов для кружков на стартовом экране (монохромные, тонкая линия)
export type OrbitIconName = 'feed' | 'mic' | 'map' | 'event' | 'chat';

const line = (color: string) => ({ stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

export function OrbitIcon({ name, color, size }: { name: OrbitIconName; color: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'feed' ? (
        <>
          <Rect x={4} y={4} width={16} height={7} rx={2} {...line(color)} />
          <Rect x={4} y={13} width={16} height={7} rx={2} {...line(color)} />
        </>
      ) : null}
      {name === 'mic' ? (
        <>
          <Rect x={9} y={3.5} width={6} height={11} rx={3} {...line(color)} />
          <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" {...line(color)} />
        </>
      ) : null}
      {name === 'map' ? (
        <>
          <Path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10C5.5 15.3 12 21 12 21Z" {...line(color)} />
          <Circle cx={12} cy={10} r={2.3} {...line(color)} />
        </>
      ) : null}
      {name === 'event' ? (
        <>
          <Rect x={4} y={5.5} width={16} height={14.5} rx={2.5} {...line(color)} />
          <Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" {...line(color)} />
        </>
      ) : null}
      {name === 'chat' ? <Path d="M20.5 4 10.5 14M20.5 4l-6.5 16.5-3.5-6.5L4 10.5 20.5 4Z" {...line(color)} /> : null}
    </Svg>
  );
}
