import Svg, { Path } from 'react-native-svg';

// Тонкие значки камеры историй (линия 1,8 px, без фона)
const W = 1.8;
const line = (color: string) => ({ stroke: color, strokeWidth: W, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

// Молния; «выкл» — перечёркнутая, «авто» — с буквой A
export function FlashIcon({ color, mode, size = 24 }: { color: string; mode: 'off' | 'on' | 'auto'; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M13 3L6 13.5h5L10 21l7-10.5h-5L13 3Z" {...line(color)} fill={mode === 'on' ? color : 'none'} />
      {mode === 'off' ? <Path d="M4 4l16 16" {...line(color)} /> : null}
      {mode === 'auto' ? <Path d="M17 5l1.8 4.4M17 5l-1.8 4.4M16 8h2" {...line(color)} strokeWidth={1.5} /> : null}
    </Svg>
  );
}

// Переворот камеры: две изогнутые стрелки
export function FlipCameraIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 11a8 8 0 0 1 13.5-5.5L20 8M20 4v4h-4" {...line(color)} />
      <Path d="M20 13a8 8 0 0 1-13.5 5.5L4 16M4 20v-4h4" {...line(color)} />
    </Svg>
  );
}

// Отменить последний штрих
export function UndoIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 7L4.5 11.5 9 16" {...line(color)} />
      <Path d="M5 11.5h8.5a5.5 5.5 0 0 1 0 11H11" {...line(color)} transform="translate(0 -4)" />
    </Svg>
  );
}

// Инструменты рисования: ручка, маркер, неон, ластик
export function BrushGlyph({ tool, color = '#FFFFFF', size = 26 }: { tool: 'pen' | 'marker' | 'neon' | 'eraser'; color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {tool === 'pen' ? <Path d="M5 19l1-4 10-10 3 3-10 10-4 1Z" {...line(color)} /> : null}
      {tool === 'marker' ? <Path d="M6 18l2-5 8-8 3 3-8 8-5 2Z M4 21h8" {...line(color)} strokeWidth={2.4} opacity={0.9} /> : null}
      {tool === 'neon' ? (
        <>
          <Path d="M5 17c4-8 10-8 14-2" {...line(color)} strokeWidth={5} opacity={0.3} />
          <Path d="M5 17c4-8 10-8 14-2" {...line(color)} strokeWidth={2} />
        </>
      ) : null}
      {tool === 'eraser' ? <Path d="M8 20h11M5 15l8-8 6 6-6 6H9l-4-4Z" {...line(color)} /> : null}
    </Svg>
  );
}

// Глаз: «Просмотры»
export function EyeIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" {...line(color)} />
      <Path d="M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z" {...line(color)} />
    </Svg>
  );
}

// Фото из галереи
export function PhotoIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5Z" {...line(color)} />
      <Path d="M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" {...line(color)} />
      <Path d="m3.5 16 4.5-4.5 4 4 3-3 5.5 5" {...line(color)} />
    </Svg>
  );
}
