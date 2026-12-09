import { z } from 'zod';
import { authorSchema } from '../core/author';
import { postPhotoSchema } from '../posts/posts';

export const STORY_CAPTION_MAX = 200;
export const STORY_TTL_HOURS = 24;
// Текстовая история: слова на цветном фоне
export const STORY_TEXT_MAX = 300;
// Фоны текстовой истории: спокойные монохромные и пастельные цвета; сами цвета рисует приложение
export const STORY_TEXT_BGS = ['ink', 'sand', 'sage', 'sky', 'rose'] as const;
export const storyTextBgSchema = z.enum(STORY_TEXT_BGS);
export type StoryTextBg = z.infer<typeof storyTextBgSchema>;
// photo — фото, text — слова на фоне; video зарезервировано (видео-истории сервер пока не принимает)
export const STORY_MEDIA_TYPES = ['photo', 'video', 'text'] as const;
export const storyMediaTypeSchema = z.enum(STORY_MEDIA_TYPES);
export type StoryMediaType = z.infer<typeof storyMediaTypeSchema>;

// ——— Объекты редактора поверх истории (хранятся в stories.overlay как JSON) ———
// Координаты центра объекта — доли экрана от 0 до 1 (x вправо, y вниз), поэтому история одинаково выглядит на любом экране.
export const STORY_OVERLAY_MAX_ITEMS = 60;
export const STORY_STROKE_MAX_POINTS = 600;
export const STORY_TEXT_FONTS = ['sans', 'bold', 'serif', 'mono', 'italic', 'script'] as const;

const place = {
  x: z.number().min(-0.5).max(1.5),
  y: z.number().min(-0.5).max(1.5),
  scale: z.number().min(0.1).max(10),
  // Поворот в радианах
  rotation: z.number().min(-20).max(20),
};
const itemId = z.string().max(40);

export const storyOverlayItemSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('text'),
    id: itemId,
    text: z.string().min(1).max(200),
    color: z.string().max(20),
    font: z.enum(STORY_TEXT_FONTS),
    align: z.enum(['left', 'center', 'right']),
    // none — без подложки, fill — сплошная, soft — полупрозрачная
    bg: z.enum(['none', 'fill', 'soft']),
    // Размер шрифта в точках при ширине экрана 360
    size: z.number().min(12).max(120),
    ...place,
  }),
  z.object({ type: z.literal('gif'), id: itemId, gifUrl: z.string().max(500).nullable(), title: z.string().max(100), width: z.number().int().min(1).max(4000), height: z.number().int().min(1).max(4000), ...place }),
  // Фото из галереи отдельным слоем: файл загружен как обычное фото истории (mediaId), без него слой не показать
  z.object({ type: z.literal('image'), id: itemId, mediaId: z.string().uuid(), width: z.number().int().min(1).max(10000), height: z.number().int().min(1).max(10000), ...place }),
  // Отметка человека: плашка @имя
  z.object({ type: z.literal('tag'), id: itemId, name: z.string().max(100), nickname: z.string().max(40).nullable(), profileId: z.string().max(60).nullable(), ...place }),
  // Плашка трека (пока без воспроизведения)
  z.object({ type: z.literal('music'), id: itemId, title: z.string().max(100), artist: z.string().max(100), ...place }),
  z.object({
    type: z.literal('stroke'),
    id: itemId,
    tool: z.enum(['pen', 'marker', 'neon']),
    color: z.string().max(20),
    // Толщина в точках при ширине экрана 360
    width: z.number().min(1).max(60),
    points: z.array(z.tuple([z.number().min(-0.5).max(1.5), z.number().min(-0.5).max(1.5)])).min(1).max(STORY_STROKE_MAX_POINTS),
  }),
]);
export type StoryOverlayItem = z.infer<typeof storyOverlayItemSchema>;

export const storyOverlaySchema = z.object({
  version: z.literal(1),
  // Отношение ширины к высоте экрана, на котором делали историю: по нему просмотр рисует тот же кадр
  aspect: z.number().min(0.2).max(3).optional(),
  // Куда сдвинули, как увеличили и повернули само фото
  photo: z.object(place).optional(),
  items: z.array(storyOverlayItemSchema).max(STORY_OVERLAY_MAX_ITEMS),
});
export type StoryOverlay = z.infer<typeof storyOverlaySchema>;

// Кто видит историю: все (включая преподавателей и гостей), только студенты, друзья (друзей на сервере пока нет — пока видит только автор)
export const STORY_VISIBILITIES = ['all', 'students', 'friends'] as const;
export const storyVisibilitySchema = z.enum(STORY_VISIBILITIES);
export type StoryVisibility = z.infer<typeof storyVisibilitySchema>;

export const storySchema = z.object({
  visibility: storyVisibilitySchema,
  storyId: z.string(),
  mediaType: storyMediaTypeSchema,
  // Фото истории; у текстовой истории его нет
  photo: postPhotoSchema.nullable(),
  // Фон текстовой истории; у остальных null
  textBg: storyTextBgSchema.nullable(),
  // Подпись к фото или сам текст текстовой истории
  caption: z.string(),
  // Текст, рисунок, GIF, отметки и трек поверх фото; null — без правок
  overlay: storyOverlaySchema.nullable(),
  createdAt: z.iso.datetime(),
  // Когда история пропадёт
  expiresAt: z.iso.datetime(),
  viewedByMe: z.boolean(),
  // Сколько человек посмотрело; известно только автору, остальным — null
  viewCount: z.number().int().nullable(),
  // Поставил ли я лайк; сколько лайков — известно только автору, остальным null
  likedByMe: z.boolean(),
  likeCount: z.number().int().nullable(),
  canDelete: z.boolean(),
});
export type Story = z.infer<typeof storySchema>;

// Истории одного автора — один кружок вверху ленты
export const storyGroupSchema = z.object({
  author: authorSchema,
  isMine: z.boolean(),
  // Есть ли среди них ещё не просмотренные мной
  hasUnseen: z.boolean(),
  // От старых к новым
  stories: z.array(storySchema),
});
export type StoryGroup = z.infer<typeof storyGroupSchema>;

export const storiesResponseSchema = z.object({
  // Сначала свои, затем с непросмотренными, затем просмотренные
  groups: z.array(storyGroupSchema),
});
export type StoriesResponse = z.infer<typeof storiesResponseSchema>;

export const createPhotoStoryRequestSchema = z.object({
  // Фото, загруженное через POST /v1/media?purpose=story
  mediaId: z.uuid(),
  caption: z.string().trim().max(STORY_CAPTION_MAX).default(''),
  overlay: storyOverlaySchema.optional(),
  visibility: storyVisibilitySchema.default('friends'),
});

export const createTextStoryRequestSchema = z.object({
  type: z.literal('text'),
  text: z.string().trim().min(1).max(STORY_TEXT_MAX),
  textBg: storyTextBgSchema,
  visibility: storyVisibilitySchema.default('friends'),
});

// Либо фото (как раньше), либо текстовая история
export const createStoryRequestSchema = z.union([createTextStoryRequestSchema, createPhotoStoryRequestSchema]);
export type CreateStoryRequest = z.input<typeof createStoryRequestSchema>;

// Ответ зрителя на историю: текст и/или GIF
export const STORY_REPLY_MAX = 300;
export const storyReplySchema = z.object({
  text: z.string().nullable(),
  gifUrl: z.string().nullable(),
  gifTitle: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export type StoryReply = z.infer<typeof storyReplySchema>;

export const createStoryReplyRequestSchema = z
  .object({
    text: z.string().trim().max(STORY_REPLY_MAX).optional(),
    // GIF из окна выбора — в том же виде, что в личных сообщениях (ответ уходит в переписку с автором)
    gif: z
      .object({
        id: z.string().min(1).max(64),
        title: z.string().max(140),
        url: z.string().max(500).nullable(),
        previewUrl: z.string().max(500).nullable(),
        width: z.number().int().min(1).max(4000),
        height: z.number().int().min(1).max(4000),
      })
      .optional(),
  })
  .refine((value) => (value.text !== undefined && value.text !== '') || value.gif !== undefined, { message: 'Нужен текст или GIF' });
export type CreateStoryReplyRequest = z.input<typeof createStoryReplyRequestSchema>;

export type CreateStoryReplyInput = z.output<typeof createStoryReplyRequestSchema>;

// Кто посмотрел и когда, и поставил ли лайк; видит только автор. Ответы приходят в личные сообщения
export const storyViewersResponseSchema = z.object({
  viewers: z.array(z.object({ viewer: authorSchema, viewedAt: z.iso.datetime(), liked: z.boolean() })),
});

export const storyLikeResponseSchema = z.object({ liked: z.boolean() });
export type StoryLikeResponse = z.infer<typeof storyLikeResponseSchema>;
export type StoryViewersResponse = z.infer<typeof storyViewersResponseSchema>;
