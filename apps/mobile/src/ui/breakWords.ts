import { Platform } from 'react-native';

// Переносить очень длинные слова и ссылки без пробелов (в браузере по умолчанию они выпирают за пузырь).
// На телефоне React Native сам разбивает длинные слова, поэтому там стиль не нужен. Этого свойства нет в типах React Native
export const breakWords = Platform.OS === 'web' ? ({ overflowWrap: 'anywhere', wordBreak: 'break-word' } as object) : null;
