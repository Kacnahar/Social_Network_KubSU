# Graph Report - Social_Network_KubSU  (2026-12-04)

## Corpus Check
- 649 files · ~544,495 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 2, .wasm 1)

## Summary
- 5490 nodes · 18254 edges · 236 communities (156 shown, 80 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 617 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `93a46667`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- VoiceMenu.tsx
- moderation/service.ts
- FullCatalogHome.tsx
- Сервер: настройки и зависимости
- src/index.ts
- forum-topic.tsx
- security-reviewer.md
- SellForm.tsx
- HelpBody.tsx
- stories/api.ts
- components.tsx
- profile.ts
- push/service.ts
- core/routes.ts
- EditProfile.tsx
- stories/stories.ts
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- auth.ts
- ads.test.ts
- posts/service.ts
- request
- useSignedIn
- Comments.tsx
- core/routes.ts
- Документы: три личности и качество
- admin/service.ts
- Feed
- Настройки TypeScript
- Группа 30
- i18n/index.ts
- Группа 32
- mobile/package.json
- stories/service.ts
- Группа 35
- forum/service.ts
- Группа 37
- Группа 38
- Группа 39
- Группа 40
- Группа 41
- ha
- Группа 43
- Группа 44
- eventsView.ts
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- src/events/events.ts
- can
- Группа 52
- VoiceHome.tsx
- app.ts
- scripts
- dateFormat
- Группа 57
- ads.ts
- notifications.ts
- features/rooms/moderation.ts
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- blocks/service.ts
- math
- build
- t
- v
- Группа 71
- Группа 72
- Группа 73
- Группа 74
- Группа 75
- Группа 76
- Группа 77
- Группа 78
- Группа 79
- Группа 80
- draco_wasm_wrapper.js
- FormParts.tsx
- ma
- terrain.ts
- AvatarCropper.tsx
- StoryTextComposer.tsx
- resources.ts
- draco_decoder.js
- features/forum/forum.ts
- StoryCamera
- Map3DScreen.tsx
- RentForm.tsx
- admin/format.ts
- c
- notifications/format.test.ts
- build_campus.py
- W
- Scene.tsx
- devSessions.ts
- Props
- forum/store.ts
- ServiceForm.tsx
- JobForm.tsx
- cone
- map3d-osm.mjs
- Ka
- BubbleParts.tsx
- build-addresses.py
- PhoneSection.tsx
- useColors
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- AttachmentParts.tsx
- chat.ts
- thread.ts
- signup.tsx
- messages.ts
- ServiceLogo.tsx
- MapChrome.tsx
- friends/api.ts
- geo.ts
- useColors
- ads/store.ts
- weekSchedule.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- Map3DScreen.tsx
- A
- ListProps
- AdPhoto.tsx
- StoryEditor
- profileCache.ts
- persona/service.ts
- StoryControls.tsx
- sort.ts
- friends/testData.ts
- MediaScreen
- rooms/api.ts
- types.ts
- 3D-карта: какие фото нужны
- stairs
- Props
- i18n.test.mjs
- korp_l
- photo.ts
- BirthDatePicker
- MessageIcons.tsx
- StoryOverlayView.tsx
- callRuntimeCallbacks
- SessionContextValue
- registration.ts
- react-native-svg
- scheduleExample.ts
- Props
- Shared
- likes/service.ts
- design-screen.md
- PostWithCommentsProps
- Props
- zoneProps
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- RoomControlsProps
- Английский: словарь терминов
- Армянский: словарь терминов
- plural.ts
- TabBar.tsx
- design-fixer-small.md
- VoiceMic.tsx
- Scroller
- push.web.ts
- Props
- QuickAction
- Props
- Props
- Props
- AdDetailScreen.tsx
- CommentListProps
- birth.ts
- Props
- devDependencies
- verification.ts
- Props
- SessionProvider
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- useLikes
- storyBackgrounds.ts
- Props
- feed/api.ts
- Props
- Props
- PersonaState
- ProfileFormProps
- app-connector.md
- chain
- Round
- PostCardProps
- Props
- Props
- rooms/testData.ts
- CircleProps
- relativeTime.test.ts
- Props
- Props
- WheelProps
- CommentsCardProps
- ProfilePostsProps
- Options
- AfterRoomProps
- Props
- OrbProps
- PageDef
- Stories
- Storage
- LikeProps
- ChipsProps
- ButtonProps
- Props
- ItemProps
- PopoverProps
- ProfileBodyProps
- ProfileViewProps
- SegmentedProps
- RowProps
- StepScreenProps
- UnderlineTabsProps

## God Nodes (most connected - your core abstractions)
1. `t()` - 557 edges
2. `useColors()` - 385 edges
3. `ha()` - 234 edges
4. `react-native` - 190 edges
5. `react` - 181 edges
6. `useSignedIn()` - 148 edges
7. `ja()` - 144 edges
8. `type` - 141 edges
9. `request()` - 115 edges
10. `useReduceMotion()` - 111 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/api-builder.md → packages/shared/src/core/roles.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/app-connector.md → packages/shared/src/core/roles.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/db-architect.md → packages/shared/src/core/roles.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (236 total, 80 thin omitted)

### Community 0 - "VoiceMenu.tsx"
Cohesion: 0.10
Nodes (30): createStyles(), Orb(), useLoop(), RoomEntry(), handlePress(), styles, describeRooms(), RoomsStatus (+22 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (51): ScheduleConfig, closeFinishedRooms(), joinSlot(), leaveRoom(), pickRoom(), Room, RoomDeps, roomNotOpen() (+43 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.07
Nodes (45): CatalogScreen(), styles, AdRow(), AskGlyph(), BriefcaseGlyph(), ChatGlyph(), HomeGlyph(), SellGlyph() (+37 more)

### Community 3 - "Сервер: настройки и зависимости"
Cohesion: 0.05
Nodes (48): dependencies, @app/shared@workspace:*, drizzle-orm@^0.45.4, @electric-sql/pglite@^0.5.17, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0 (+40 more)

### Community 4 - "src/index.ts"
Cohesion: 0.03
Nodes (93): newPost(), newReportedPost(), loadConfig(), STUDENT, STUDENT, TEACHER, Group, Message (+85 more)

### Community 5 - "forum-topic.tsx"
Cohesion: 0.05
Nodes (74): ForumSectionScreen(), styles, ForumTopicScreen(), back(), remove(), styles, ChatRoute(), GroupRoute() (+66 more)

### Community 6 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 7 - "SellForm.tsx"
Cohesion: 0.12
Nodes (27): NewAd_sell(), CategorySheet(), back(), choose(), go(), Group, styles, PhotoRow() (+19 more)

### Community 8 - "HelpBody.tsx"
Cohesion: 0.05
Nodes (45): line(), OrbitIcon(), OrbitIconName, AboutBody(), share(), DocPage(), styles, APP_BUILD (+37 more)

### Community 9 - "stories/api.ts"
Cohesion: 0.11
Nodes (20): createStory(), deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, StoryFlow() (+12 more)

### Community 10 - "components.tsx"
Cohesion: 0.05
Nodes (84): AdScreen(), AdminRoute(), ScheduleScreen(), Navigation(), RootLayout(), ThemedStatusBar(), LoadState, PostScreen() (+76 more)

### Community 11 - "profile.ts"
Cohesion: 0.04
Nodes (47): endOtherSessions(), getLoginHistory(), savePrivacy(), change(), dateOnlySchema, Audience, AUDIENCES, audienceSchema (+39 more)

### Community 12 - "push/service.ts"
Cohesion: 0.03
Nodes (49): sourceFiles(), serverDir, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, VapidConfig, VoiceConfig, isBanned() (+41 more)

### Community 13 - "core/routes.ts"
Cohesion: 0.06
Nodes (46): AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), DEV_PEOPLE, friendCountOf() (+38 more)

### Community 14 - "EditProfile.tsx"
Cohesion: 0.05
Nodes (50): FriendsScreen(), goTo(), listHeader(), tabLabel(), Placeholder(), RoleIcon(), styles, COURSES (+42 more)

### Community 15 - "stories/stories.ts"
Cohesion: 0.08
Nodes (25): createPhotoStoryRequestSchema, createStoryReplyRequestSchema, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place, Story, STORY_CAPTION_MAX (+17 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.23
Nodes (17): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), enable() (+9 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "auth.ts"
Cohesion: 0.05
Nodes (42): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AccountResponse, accountResponseSchema, AuthPasswordLoginRequest, authPasswordLoginRequestSchema (+34 more)

### Community 20 - "ads.test.ts"
Cohesion: 0.14
Nodes (16): ListSection(), SectionScreen(), AdDraft, categoryOfAd(), categoryOfFilter(), filterAds(), filterByAdFilter(), filterByCategory() (+8 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.05
Nodes (89): isBlockedEitherWay(), notBlockedWith(), unlessBlocked(), userNotFound(), idParam, registerFriendsRoutes(), accountOf(), me() (+81 more)

### Community 22 - "request"
Cohesion: 0.09
Nodes (34): banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports(), listRoomReports() (+26 more)

### Community 23 - "useSignedIn"
Cohesion: 0.05
Nodes (79): EventsScreen(), styles, ComposeScreen(), cancel(), close(), publish(), useGuestExit(), ProfileEditScreen() (+71 more)

### Community 24 - "Comments.tsx"
Cohesion: 0.05
Nodes (61): CommentsDemoScreen(), styles, PostWithComments(), blocked, emit(), listeners, markBlocked(), subscribe() (+53 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (81): Config, deleteAccount(), changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup() (+73 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.07
Nodes (55): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+47 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "i18n/index.ts"
Cohesion: 0.05
Nodes (63): SettingsScreen(), styles, ThemeBody(), styles, WelcomeScreen(), enterAsGuest(), line(), MoonGlyph() (+55 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (66): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+58 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.09
Nodes (43): purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications(), forumTopicPhotos (+35 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.10
Nodes (46): blockSidesOf(), hasBlocked(), notBlockedBy(), loadAuthors(), idParam, registerForumRoutes(), accountOf(), addMessage() (+38 more)

### Community 37 - "Группа 37"
Cohesion: 0.12
Nodes (17): Жёсткие правила (нарушать нельзя), Удаление аккаунта удаляет всё, Не делать функции вне этапа: друзья, сообщения, группы, новости, Звук не записывается (egress LiveKit не ставить), Невзаимные отметки не видит никто, Без телефона и документов; без зарубежных облаков; EXIF стирать, Будущие модули: друзья, сообщения, группы, новости, LiveKit (свой сервер) (+9 more)

### Community 38 - "Группа 38"
Cohesion: 0.14
Nodes (16): Отложено: письма D3, хранилище фото D8, телефоны D4, админка (остальное), Деньги и лимиты: платные траты только с согласия, Стек: pnpm-монорепо, PostgreSQL+Drizzle, LiveKit, российский хостинг, Где мы сейчас: части 0–6 сделаны, остановка после каждой части, Уведомления: /v1/push/*, Части системы и их состояние, push_subscriptions, Расписание и push T30–T35: пн/ср/пт 20:00, Web Push, проверка адреса подписки (+8 more)

### Community 39 - "Группа 39"
Cohesion: 0.12
Nodes (16): Название соцсети не выбрано; без имени и логотипа КубГУ, Комнаты: «Ещё раз» и раскрытие (marks, matches, reveal) — позже, room_marks, matches, reveal_cards, chat_messages — позже, Решить: название проекта (F1), Решить: «ещё раз» и раскрытие (F5), нужен юрист, Решить: подтверждение студента (G1), Проверка вдвоём с живым звуком, Решить: деньги D1–D8 (+8 more)

### Community 40 - "Группа 40"
Cohesion: 0.12
Nodes (15): runs-on, steps, timeout-minutes, jobs, check, name, on, pull_request (+7 more)

### Community 41 - "Группа 41"
Cohesion: 0.14
Nodes (15): Экран комнаты: useRoomState опрашивает каждые 2,5 с, Вход: /v1/auth/start, verify, logout; два режима, Путь «вошёл → кнопка → в комнате», Профиль: /v1/profile, /v1/profiles/:id, События в реальном времени (WebSocket) — позже, Комнаты: модерация /v1/rooms/:id/state, votes, ballot, mutes, reports, Комнаты: персона /v1/rooms/me, ник, Комнаты: расписание и вход /v1/rooms/slots, join, leave (+7 more)

### Community 42 - "ha"
Cohesion: 0.05
Nodes (69): ha(), Ae(), ah(), $b(), bg(), bi(), ch(), ci() (+61 more)

### Community 43 - "Группа 43"
Cohesion: 0.20
Nodes (14): Лента: GET /v1/feed, Фото: POST /v1/media, GET /v1/media/:id, Посты: /v1/posts/* (лайки, комментарии, жалобы), Истории: /v1/stories/*, accounts — закрытый аккаунт, persona_links — мост (читает только core/identity), Лента — без своих таблиц, Группы таблиц: ядро, комнаты, мост, посты/истории (+6 more)

### Community 44 - "Группа 44"
Cohesion: 0.13
Nodes (14): engines, node, name, packageManager, private, scripts, check, db:seed (+6 more)

### Community 45 - "eventsView.ts"
Cohesion: 0.17
Nodes (15): share(), coverSeed(), EVENT_CATEGORY_LABEL, EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL, eventDay(), EventGroup, EventGroupKey (+7 more)

### Community 46 - "Группа 46"
Cohesion: 0.13
Nodes (12): livekit-client@^2.25.0, call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported (+4 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (61): typeOfAd(), AdFilters, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES (+53 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (28): listQuery, noProfile(), registerNotificationsRoutes(), ACTIONS, badRequest(), cursorSchema, getNotificationSettings(), groupKeyOf() (+20 more)

### Community 50 - "src/events/events.ts"
Cohesion: 0.10
Nodes (23): attendEvent(), getEvents(), unattendEvent(), toggle(), CreateEventRequest, EVENT_AVATARS_MAX, EVENT_CATEGORIES, EVENT_DESCRIPTION_MAX (+15 more)

### Community 51 - "can"
Cohesion: 0.05
Nodes (59): ForumScreen(), openSection(), styles, styles, NotificationsRoute(), NewStoryScreen(), FeedScreen(), styles (+51 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.10
Nodes (26): VoiceScreen(), useNow(), buzz(), VoiceHome(), join(), onMic(), ADJECTIVES, ANCHOR (+18 more)

### Community 54 - "app.ts"
Cohesion: 0.09
Nodes (35): AppDeps, buildApp(), errorBody(), myProfile(), session(), findProfileId(), Db, idParam (+27 more)

### Community 55 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 56 - "dateFormat"
Cohesion: 0.23
Nodes (12): cache, dateFormat(), DateFormatter, formatNumber(), language(), OWN_MONTHS, withOwnMonths(), formatToParts() (+4 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (41): AdForm(), pickPhotos(), publish(), styles, AdRowProps, styles, AD_CATEGORIES, AD_DESCRIPTION_MAX (+33 more)

### Community 59 - "notifications.ts"
Cohesion: 0.09
Nodes (27): getNotificationSettings(), expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, NOTIFICATION_TYPES, notificationItemSchema (+19 more)

### Community 60 - "features/rooms/moderation.ts"
Cohesion: 0.08
Nodes (37): clockOptions, dayOptions, formatBlockedUntil(), isInFuture(), kickButtonTitle(), kickFor(), minutesLeft(), muteFor() (+29 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.07
Nodes (31): addComment(), commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif (+23 more)

### Community 65 - "blocks/service.ts"
Cohesion: 0.07
Nodes (37): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+29 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "t"
Cohesion: 0.05
Nodes (99): run(), save(), GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles, TITLES, SettingsPageScreen() (+91 more)

### Community 69 - "v"
Cohesion: 0.17
Nodes (45): $a(), Aa(), Ad(), ai(), Bd(), Cd(), Cf(), $d() (+37 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.10
Nodes (24): Lg(), Yh(), B(), C(), D(), E(), G(), H() (+16 more)

### Community 82 - "FormParts.tsx"
Cohesion: 0.09
Nodes (41): NewAd_job(), NewAd_rent(), NewAd_service(), NewTopicScreen(), AddressField(), Collapsible(), DistrictSheet(), FIELD_HEIGHT (+33 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (43): Ab(), ac(), Bb(), bc(), $c(), Cb(), cc(), de() (+35 more)

### Community 84 - "terrain.ts"
Cohesion: 0.08
Nodes (48): obstacleOf(), boxOf(), pointsOf(), bounds, square, indoor, pitches, ModelPlace (+40 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "StoryTextComposer.tsx"
Cohesion: 0.14
Nodes (21): clamp01(), clampSize(), INK_PALETTE, isLight(), scaledFont(), sliderToValue(), TEST_TRACKS, textBackground() (+13 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "features/forum/forum.ts"
Cohesion: 0.09
Nodes (26): react(), ForumRole, hasNew(), heat(), isMe(), LIKE_REACTION, listeners, myReactions (+18 more)

### Community 90 - "StoryCamera"
Cohesion: 0.16
Nodes (17): AnimatedCircle, StoryCamera(), onCaptureLongPress(), onCapturePress(), onCaptureRelease(), pickFromGallery(), shoot(), startVideo() (+9 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.12
Nodes (21): BODY_RADIUS, Controls, EYE_HEIGHT, FOV, MapMode, WALK_SPEED, Box, clamp() (+13 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.08
Nodes (41): AdType, AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+33 more)

### Community 93 - "admin/format.ts"
Cohesion: 0.17
Nodes (14): ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview(), author (+6 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (35): c(), ag(), Bf(), bh(), Ce(), Cg(), Df(), Hd() (+27 more)

### Community 95 - "notifications/format.test.ts"
Cohesion: 0.20
Nodes (10): expo-notifications@~58.1.11, ACTIONS, notificationParts(), notificationText(), anna, safePushPath(), usePushTaps(), NotificationItem (+2 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): clampOrbit(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "devSessions.ts"
Cohesion: 0.14
Nodes (23): submit(), devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), readTestSessions, Record (+15 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.07
Nodes (33): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), getForumTopics(), setForumBest(), setForumMessageLike() (+25 more)

### Community 102 - "ServiceForm.tsx"
Cohesion: 0.12
Nodes (30): publish(), districtLabel(), publish(), asksAudience(), emptyServiceDraft(), Experience, EXPERIENCES, formatServicePrice() (+22 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.13
Nodes (28): cardPrice(), EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX (+20 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "Ka"
Cohesion: 0.18
Nodes (35): Ba(), Be(), Ca(), Db(), Eb(), Eg(), Gc(), Hc() (+27 more)

### Community 107 - "BubbleParts.tsx"
Cohesion: 0.25
Nodes (10): EventBlock(), FileBlock(), fmt(), GifBlock(), styles, TINTS, VoiceBlock(), FileIcon() (+2 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "PhoneSection.tsx"
Cohesion: 0.24
Nodes (13): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+5 more)

### Community 110 - "useColors"
Cohesion: 0.07
Nodes (49): LoginScreen(), byCode(), submit(), styles, styles, VerifyScreen(), Step(), styles (+41 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.14
Nodes (23): styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet (+15 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.09
Nodes (18): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+10 more)

### Community 114 - "AttachmentParts.tsx"
Cohesion: 0.17
Nodes (23): send(), BubbleAttachments(), DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment (+15 more)

### Community 115 - "chat.ts"
Cohesion: 0.30
Nodes (8): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, sameDay(), Reply, Topic

### Community 116 - "thread.ts"
Cohesion: 0.23
Nodes (8): buildThread(), together(), listTime(), sameDay(), SERIES_MINUTES, NOW, ThreadItem, Message

### Community 117 - "signup.tsx"
Cohesion: 0.15
Nodes (16): displayNameOf(), emptySignupValues, Gender, MIN_AGE, MONTHS, nameError(), SignupErrors, SignupField (+8 more)

### Community 118 - "messages.ts"
Cohesion: 0.10
Nodes (21): at(), ChatMedia, FILES, LINKS, MediaFile, MediaLink, mediaOf(), MediaVoice (+13 more)

### Community 119 - "ServiceLogo.tsx"
Cohesion: 0.16
Nodes (12): FACULTIES, Faculty, filterFaculties(), shortFaculty(), HOSTS, LinkService, MAX_LINKS, SERVICE_LABEL (+4 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.10
Nodes (24): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+16 more)

### Community 121 - "friends/api.ts"
Cohesion: 0.13
Nodes (15): accept(), confirmRemove(), decline(), press(), run(), addFriend(), getFriendRequests(), getFriends() (+7 more)

### Community 122 - "geo.ts"
Cohesion: 0.33
Nodes (11): isBlocked(), near(), Obstacle, walk(), closestOnSegment(), inPolygon(), groundHeight(), inZone() (+3 more)

### Community 123 - "useColors"
Cohesion: 0.03
Nodes (125): CHOICES, NewAdChooser(), styles, GROUPS, styles, Picked, styles, styles (+117 more)

### Community 124 - "ads/store.ts"
Cohesion: 0.12
Nodes (22): ads, now, Ad, ads, base, listeners, subscribe(), useAd() (+14 more)

### Community 125 - "weekSchedule.ts"
Cohesion: 0.15
Nodes (12): now, DayGroup, dayLabel(), dayOptions, daysBetween(), formatClock(), groupSlotsByDay(), startOfDay() (+4 more)

### Community 126 - "createWasm"
Cohesion: 0.16
Nodes (17): abort(), _abort(), addOnInit(), addRunDependency(), assert(), createWasm(), instantiateArrayBuffer(), instantiateAsync() (+9 more)

### Community 128 - "north_a_frame"
Cohesion: 0.16
Nodes (8): bridge_shell(), I(), bridges(), north_a(), north_a_frame(), I(), north_n(), north_n_frame()

### Community 129 - "dogleg"
Cohesion: 0.16
Nodes (8): dogleg(), block(), box(), I(), O(), zone(), north_l(), Part

### Community 130 - "Map3DScreen.tsx"
Cohesion: 0.15
Nodes (13): createControls(), Map3DScreen(), styles, Indoor, maps, MiniMap, near(), onMiniMap() (+5 more)

### Community 133 - "AdPhoto.tsx"
Cohesion: 0.11
Nodes (19): AdPhoto(), SectionIcon(), styles, AdGallery(), dist(), PhotoViewer(), Pt, styles (+11 more)

### Community 134 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.22
Nodes (12): DateParts, DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit(), listeners (+4 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.25
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 137 - "StoryControls.tsx"
Cohesion: 0.22
Nodes (12): CHROME_DIM, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles (+4 more)

### Community 138 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 139 - "friends/testData.ts"
Cohesion: 0.23
Nodes (12): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+4 more)

### Community 140 - "MediaScreen"
Cohesion: 0.18
Nodes (12): MediaRoute(), tile(), dm, duration(), MediaScreen(), monthTitle(), PhotoPager(), styles (+4 more)

### Community 141 - "rooms/api.ts"
Cohesion: 0.09
Nodes (20): submit(), castBallot(), getPersona(), getRoomState(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins() (+12 more)

### Community 142 - "types.ts"
Cohesion: 0.15
Nodes (12): campus, centroid(), signedArea(), Building, BuildingKind, CampusData, Flat, Green (+4 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 146 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "photo.ts"
Cohesion: 0.17
Nodes (12): addAssets(), pickFromGallery(), takePhoto(), checkPhoto(), readPhoto(), MEDIA_MAX_BYTES, MEDIA_PURPOSES, MEDIA_TYPES (+4 more)

### Community 149 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 150 - "MessageIcons.tsx"
Cohesion: 0.28
Nodes (11): ChecksIcon(), CopyIcon(), ForwardIcon(), line(), MuteIcon(), NewMessageIcon(), PlaneIcon(), ReplyArrowIcon() (+3 more)

### Community 151 - "StoryOverlayView.tsx"
Cohesion: 0.18
Nodes (13): DEFAULT_PHOTO, FONT_STYLE, mono, OverlayCanvas(), PhotoBackdrop(), Placed(), script, serif (+5 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "registration.ts"
Cohesion: 0.25
Nodes (7): parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), fromIsoDate(), toIsoDate(), Signup

### Community 155 - "react-native-svg"
Cohesion: 0.20
Nodes (10): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Glyph(), StoryTrash(), styles, TRASH_SIZE, TrashAnim, useTrashAnimation() (+2 more)

### Community 156 - "scheduleExample.ts"
Cohesion: 0.25
Nodes (7): EXAMPLE_GROUPS, ExampleGroup, exampleWeek(), Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 159 - "likes/service.ts"
Cohesion: 0.08
Nodes (31): getMyLike(), likedContext(), likedHref(), ProfileRef, params, query, Cursor, cursorSchema (+23 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 164 - "design-architect.md"
Cohesion: 0.40
Nodes (4): Как работать, Общие правила (обязательны), Перед работой, Проверка перед отчётом

### Community 165 - "design-reviewer.md"
Cohesion: 0.40
Nodes (4): Как проверять, Общие правила (обязательны), Формат ответа, Что искать

### Community 166 - "emscripten_realloc_buffer"
Cohesion: 0.50
Nodes (4): emscripten_realloc_buffer(), _emscripten_resize_heap(), getHeapMax(), updateMemoryViews()

### Community 167 - "intArrayFromString"
Cohesion: 0.50
Nodes (4): ensureString(), intArrayFromString(), lengthBytesUTF8(), stringToUTF8Array()

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "plural.ts"
Cohesion: 0.27
Nodes (7): Как писать код, Перевод интерфейса, Проверка, Тексты, joinName(), plural(), splitName()

### Community 173 - "TabBar.tsx"
Cohesion: 0.08
Nodes (29): TAB_BAR, CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon(), ItemProps, LABELS, styles (+21 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "VoiceMic.tsx"
Cohesion: 0.27
Nodes (6): MicIcon(), heartbeat(), Props, Ripple(), styles, VoiceMic()

### Community 177 - "push.web.ts"
Cohesion: 0.20
Nodes (15): fetchHealth(), getPushConfig(), subscribePush(), privacy, profile, unsubscribePush(), base64UrlToBytes(), currentSubscription() (+7 more)

### Community 183 - "AdDetailScreen.tsx"
Cohesion: 0.08
Nodes (39): adsCountText(), sinceText(), ActionButton(), AmenityGrid(), Badges(), BottomBar(), ExpandableText(), HomeStats() (+31 more)

### Community 185 - "birth.ts"
Cohesion: 0.42
Nodes (7): ageOn(), formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today

### Community 188 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

### Community 189 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 191 - "SessionProvider"
Cohesion: 0.32
Nodes (7): expo-secure-store@~58.0.3, logout(), SessionProvider(), clearToken(), loadToken(), saveToken(), expo-secure-store

### Community 195 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 196 - "storyBackgrounds.ts"
Cohesion: 0.39
Nodes (6): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), STORY_TEXT_BGS, StoryTextBg

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1712 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **80 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `VoiceMenu.tsx`, `FullCatalogHome.tsx`, `forum-topic.tsx`, `AdPhoto.tsx`, `SellForm.tsx`, `HelpBody.tsx`, `StoryControls.tsx`, `components.tsx`, `sort.ts`, `MediaScreen`, `rooms/api.ts`, `EditProfile.tsx`, `StoryEditor`, `lib/push.ts`, `stories/api.ts`, `ads.test.ts`, `photo.ts`, `BirthDatePicker`, `useSignedIn`, `Comments.tsx`, `StoryOverlayView.tsx`, `request`, `MessageIcons.tsx`, `i18n/index.ts`, `likes/service.ts`, `plural.ts`, `eventsView.ts`, `Группа 46`, `FilterSheet.tsx`, `VoiceMic.tsx`, `push.web.ts`, `TabBar.tsx`, `can`, `VoiceHome.tsx`, `AdDetailScreen.tsx`, `dateFormat`, `birth.ts`, `ads.ts`, `features/rooms/moderation.ts`, `verification.ts`, `FormParts.tsx`, `ma`, `AvatarCropper.tsx`, `StoryTextComposer.tsx`, `features/forum/forum.ts`, `StoryCamera`, `RentForm.tsx`, `admin/format.ts`, `notifications/format.test.ts`, `devSessions.ts`, `forum/store.ts`, `ServiceForm.tsx`, `JobForm.tsx`, `Ka`, `BubbleParts.tsx`, `PhoneSection.tsx`, `useColors`, `AddressField.tsx`, `AttachmentParts.tsx`, `chat.ts`, `thread.ts`, `signup.tsx`, `ServiceLogo.tsx`, `useColors`, `weekSchedule.ts`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `VoiceMenu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10042283298097252 - nodes in this community are weakly interconnected._
- **Why does `react` connect `useColors` to `VoiceMenu.tsx`, `FullCatalogHome.tsx`, `Map3DScreen.tsx`, `forum-topic.tsx`, `AdPhoto.tsx`, `SellForm.tsx`, `profileCache.ts`, `StoryControls.tsx`, `components.tsx`, `HelpBody.tsx`, `MediaScreen`, `rooms/api.ts`, `EditProfile.tsx`, `lib/push.ts`, `useSignedIn`, `Comments.tsx`, `StoryOverlayView.tsx`, `i18n/index.ts`, `mobile/package.json`, `TabBar.tsx`, `Группа 46`, `FilterSheet.tsx`, `VoiceMic.tsx`, `can`, `VoiceHome.tsx`, `AdDetailScreen.tsx`, `ads.ts`, `demoComments.ts`, `t`, `FormParts.tsx`, `AvatarCropper.tsx`, `StoryTextComposer.tsx`, `features/forum/forum.ts`, `notifications/format.test.ts`, `Scene.tsx`, `forum/store.ts`, `ServiceForm.tsx`, `JobForm.tsx`, `BubbleParts.tsx`, `useColors`, `AddressField.tsx`, `StoryCanvas.tsx`, `MapChrome.tsx`, `ads/store.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._