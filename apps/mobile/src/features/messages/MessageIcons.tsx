import Svg, { Path, Rect } from 'react-native-svg';

// Значки макета сообщений: тонкая линия 1,8 px, цвет задаётся снаружи
const W = 1.8;
const line = (color: string) => ({ stroke: color, strokeWidth: W, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

// Стрелки «к предыдущему / следующему совпадению» в поиске по переписке
export function ChevronUpIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 15l6-6 6 6" {...line(color)} />
    </Svg>
  );
}

export function ChevronDownIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 9l6 6 6-6" {...line(color)} />
    </Svg>
  );
}

// Бумажный самолётик (вход в сообщения)
export function PlaneIcon({ color, size = 26 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M21 3.5 10.5 14M21 3.5l-6.8 17-3.7-6.5L4 10.3 21 3.5Z" {...line(color)} />
    </Svg>
  );
}

// Новое сообщение: лист с карандашом
export function NewMessageIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M11 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-4" {...line(color)} />
      <Path d="m17.5 3.8 2.7 2.7-8 8-3.2.5.5-3.2 8-8Z" {...line(color)} />
    </Svg>
  );
}

export function MicIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={9} y={3.5} width={6} height={11} rx={3} {...line(color)} />
      <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" {...line(color)} />
    </Svg>
  );
}

export function PlayIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8 5.5v13l11-6.5-11-6.5Z" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

// Прочитано: одна галочка (отправлено) или две (прочитано)
export function ChecksIcon({ color, double, size = 16 }: { color: string; double: boolean; size?: number }) {
  return (
    <Svg width={size} height={size * 0.7} viewBox="0 0 20 14">
      <Path d="M2 7.5 5.5 11 12.5 3" {...line(color)} strokeWidth={1.6} />
      {double ? <Path d="M8 10.5 9 11l7.5-8" {...line(color)} strokeWidth={1.6} /> : null}
    </Svg>
  );
}

export function FileIcon({ color, size = 22 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6.5 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5Z" {...line(color)} />
      <Path d="M13.5 3.5v4h4" {...line(color)} />
    </Svg>
  );
}

export function ForwardIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M14 5.5 20.5 11 14 16.5V13c-4.5 0-7.5 1.3-9.5 4.5.5-5 3.5-8.5 9.5-9V5.5Z" {...line(color)} />
    </Svg>
  );
}

export function ReplyArrowIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M10 5.5 3.5 11 10 16.5V13c4.5 0 7.5 1.3 9.5 4.5-.5-5-3.5-8.5-9.5-9V5.5Z" {...line(color)} />
    </Svg>
  );
}

export function CopyIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={8.5} y={8.5} width={11} height={11} rx={2} {...line(color)} />
      <Path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" {...line(color)} />
    </Svg>
  );
}

// «Без звука»: колокольчик с чертой
export function MuteIcon({ color, size = 18 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6.5 16.5V11a5.5 5.5 0 0 1 8.7-4.5M17.5 11v5.5l1.5 1.5H5l1.5-1.5M10 20.5h4M4 4l16 16" {...line(color)} />
    </Svg>
  );
}

// Фото-заглушка вместо картинки
export function PictureIcon({ color, size = 28 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3.5} y={4.5} width={17} height={15} rx={2.5} {...line(color)} />
      <Path d="m3.5 16 4.8-4.8 4 4 3-3 5.2 5" {...line(color)} />
    </Svg>
  );
}
