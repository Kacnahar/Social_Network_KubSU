# Graph Report - Social_Network_KubSU  (2026-12-04)

## Corpus Check
- 645 files · ~535,095 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 5451 nodes · 18214 edges · 204 communities (158 shown, 46 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 619 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `62896cd0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- VoiceMenu.tsx
- moderation/service.ts
- FullCatalogHome.tsx
- Сервер: настройки и зависимости
- src/index.ts
- compose.tsx
- security-reviewer.md
- posts/api.ts
- HelpBody.tsx
- createLiveKitGateway
- components.tsx
- profile.ts
- push/service.ts
- core/routes.ts
- useSignedIn
- stories/stories.ts
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- auth.ts
- Общий договор: админка
- posts/service.ts
- AccountPages.tsx
- request
- useReduceMotion
- core/routes.ts
- Документы: три личности и качество
- admin/service.ts
- useFeed.ts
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
- features/events/events.ts
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- NotificationsScreen.tsx
- Группа 52
- VoiceHome.tsx
- app.ts
- scripts
- dateFormat
- Группа 57
- ads.ts
- notifications.ts
- t
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- blocks/service.ts
- math
- build
- [item].tsx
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
- showToast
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
- MessageBubble
- build-addresses.py
- ChatBubble.tsx
- FormKit.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- AttachmentParts.tsx
- chat.ts
- thread.ts
- signup.tsx
- chatMedia.ts
- prefs.ts
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- useColors
- ads/store.ts
- weekSchedule.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- AdminScreen.tsx
- AdPhoto.tsx
- StoryIcons.tsx
- profileCache.ts
- persona/service.ts
- GroupInfoScreen.tsx
- sort.ts
- friends/testData.ts
- MediaScreen
- rooms/api.ts
- types.ts
- 3D-карта: какие фото нужны
- stairs
- RoomReportCard.tsx
- i18n.test.mjs
- korp_l
- photo.ts
- BirthDatePicker
- messages.ts
- themeStore.ts
- callRuntimeCallbacks
- SessionContextValue
- registration.ts
- ZoomPage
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
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- admin/api.test.ts
- Scroller
- push.web.ts
- Props
- QuickAction
- Props
- Props
- Props
- ErrorText
- CommentListProps
- birth.ts
- Props
- core/push.ts
- Props
- Props
- SessionProvider
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- useLikes
- storyBackgrounds.ts
- Props
- banText.ts
- Props
- Props
- PersonaState
- ProfileFormProps
- app-connector.md

## God Nodes (most connected - your core abstractions)
1. `t()` - 557 edges
2. `useColors()` - 385 edges
3. `ha()` - 234 edges
4. `react-native` - 190 edges
5. `react` - 181 edges
6. `useSignedIn()` - 148 edges
7. `ja()` - 144 edges
8. `type` - 141 edges
9. `request()` - 114 edges
10. `useReduceMotion()` - 111 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `useFail()`  [INFERRED]
  .claude/agents/app-connector.md → apps/mobile/src/lib/useFail.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/api-builder.md → packages/shared/src/core/roles.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (204 total, 46 thin omitted)

### Community 0 - "VoiceMenu.tsx"
Cohesion: 0.09
Nodes (33): getPersona(), createStyles(), Orb(), useLoop(), RoomEntry(), handlePress(), styles, describeRooms() (+25 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (75): DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, ScheduleConfig, VoiceConfig, DbOptions, roomPersonalMutes, closeFinishedRooms() (+67 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.09
Nodes (38): CatalogScreen(), styles, AdRow(), AdRowProps, styles, filterByCategory(), formatAdPrice(), useAds() (+30 more)

### Community 3 - "Сервер: настройки и зависимости"
Cohesion: 0.05
Nodes (48): dependencies, @app/shared@workspace:*, drizzle-orm@^0.45.4, @electric-sql/pglite@^0.5.17, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0 (+40 more)

### Community 4 - "src/index.ts"
Cohesion: 0.03
Nodes (88): now, newPost(), newReportedPost(), sourceFiles(), loadConfig(), STUDENT, STUDENT, TEACHER (+80 more)

### Community 5 - "compose.tsx"
Cohesion: 0.07
Nodes (40): ComposeScreen(), cancel(), close(), publish(), Picked, styles, MessagesScreen(), DraftStrip() (+32 more)

### Community 6 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 7 - "posts/api.ts"
Cohesion: 0.06
Nodes (40): createPost(), deleteComment(), deletePost(), getComments(), likePost(), reportComment(), reportPost(), setCommentLike() (+32 more)

### Community 8 - "HelpBody.tsx"
Cohesion: 0.07
Nodes (36): AboutBody(), share(), DocPage(), SocialsPage(), styles, WhatsNewPage(), openLink(), styles (+28 more)

### Community 10 - "components.tsx"
Cohesion: 0.04
Nodes (81): AdScreen(), CHOICES, NewAdChooser(), styles, ScheduleScreen(), CommentsDemoScreen(), styles, Navigation() (+73 more)

### Community 11 - "profile.ts"
Cohesion: 0.04
Nodes (53): getFriendRequests(), getFriends(), getProfileFriends(), savePrivacy(), change(), dateOnlySchema, Audience, AUDIENCES (+45 more)

### Community 12 - "push/service.ts"
Cohesion: 0.04
Nodes (36): VapidConfig, ConsoleMailer, Mailer, Person, deliver(), Payload, processPushJobs(), PushQueueDeps (+28 more)

### Community 13 - "core/routes.ts"
Cohesion: 0.05
Nodes (52): serverDir, AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), DEV_PEOPLE (+44 more)

### Community 14 - "useSignedIn"
Cohesion: 0.03
Nodes (92): useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), NewStoryScreen(), useAdminList(), RoleIcon(), styles, MONTHS (+84 more)

### Community 15 - "stories/stories.ts"
Cohesion: 0.06
Nodes (30): createPhotoStoryRequestSchema, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place (+22 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.20
Nodes (20): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), enable() (+12 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "auth.ts"
Cohesion: 0.05
Nodes (40): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AccountResponse, accountResponseSchema, AuthPasswordLoginRequest, AuthStartRequest (+32 more)

### Community 20 - "Общий договор: админка"
Cohesion: 0.12
Nodes (18): ADMIN_ACTIONS, ADMIN_PAGE_SIZE, AdminAccountBanRequest, adminAccountBanRequestSchema, AdminAction, AdminLogEntry, adminLogEntrySchema, adminLogResponseSchema (+10 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.06
Nodes (77): authenticate(), isBlockedEitherWay(), notBlockedWith(), unlessBlocked(), userNotFound(), idParam, registerFriendsRoutes(), accountOf() (+69 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.13
Nodes (32): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+24 more)

### Community 23 - "request"
Cohesion: 0.15
Nodes (25): submit(), enterAsGuest(), API_URL, ApiError, authGuest(), authVerify(), checkUsername(), deleteAccount() (+17 more)

### Community 24 - "useReduceMotion"
Cohesion: 0.04
Nodes (92): styles, SettingsScreen(), styles, adsCountText(), sinceText(), messengerLink(), phoneDigitsOf(), tel() (+84 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.05
Nodes (72): changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup(), getOwnEmail(), hasPassword() (+64 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.08
Nodes (48): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+40 more)

### Community 28 - "useFeed.ts"
Cohesion: 0.11
Nodes (10): getFeed(), post, FeedPage, mergeFirstPage(), Feed, FeedState, useFeed(), Post (+2 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "i18n/index.ts"
Cohesion: 0.09
Nodes (31): styles, WelcomeScreen(), line(), MoonGlyph(), styles, SunGlyph(), WelcomeCorner(), REASON_KEY (+23 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (73): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+65 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.12
Nodes (37): deleteAccount(), purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), purgeOldNotifications(), storyLayerMedia (+29 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.10
Nodes (45): blockSidesOf(), hasBlocked(), notBlockedBy(), loadAuthors(), idParam, registerForumRoutes(), addMessage(), count (+37 more)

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

### Community 45 - "features/events/events.ts"
Cohesion: 0.18
Nodes (11): styles, EVENT_FILTERS, EventFilter, EVENTS, formatEventDate(), pad(), list, now (+3 more)

### Community 46 - "Группа 46"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (63): AdType, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES, FilterCategory (+55 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (30): listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, badRequest(), cursorSchema (+22 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.05
Nodes (49): cache, chunk(), crc32(), crcTable, testPhoto(), u32(), zlibStored(), attendEvent() (+41 more)

### Community 51 - "NotificationsScreen.tsx"
Cohesion: 0.16
Nodes (17): NotificationsRoute(), getNotifications(), getUnreadCount(), markNotificationsRead(), BellLine(), NotificationsButton(), styles, useUnreadSync() (+9 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.08
Nodes (35): VoiceScreen(), MicIcon(), NickEditor(), useNow(), buzz(), styles, VoiceHome(), join() (+27 more)

### Community 54 - "app.ts"
Cohesion: 0.14
Nodes (23): AppDeps, buildApp(), errorBody(), Db, idParam, registerEventsRoutes(), createEvent(), deleteEvent() (+15 more)

### Community 55 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 56 - "dateFormat"
Cohesion: 0.24
Nodes (8): cache, DateFormatter, formatNumber(), language(), OWN_MONTHS, withOwnMonths(), formatToParts(), currentLocale()

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.05
Nodes (62): ListSection(), SectionScreen(), styles, AdFilters, filterCategoryOf(), newAdCategoryOf(), AdForm(), pickPhotos() (+54 more)

### Community 59 - "notifications.ts"
Cohesion: 0.07
Nodes (34): getNotificationSettings(), saveNotificationSettings(), GROUP_LABEL, change(), changePause(), PauseChoice, SoonRow(), styles (+26 more)

### Community 60 - "t"
Cohesion: 0.08
Nodes (48): run(), JoinState, Room(), RoomFrame(), RoomNote(), styles, rules(), VoiceSettingsScreen() (+40 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.07
Nodes (32): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+24 more)

### Community 65 - "blocks/service.ts"
Cohesion: 0.07
Nodes (37): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+29 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "[item].tsx"
Cohesion: 0.10
Nodes (32): GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles, TITLES, AccountBody(), HelpBody(), NotificationsBody() (+24 more)

### Community 69 - "v"
Cohesion: 0.17
Nodes (45): $a(), Aa(), Ad(), ai(), Bd(), Cd(), Cf(), $d() (+37 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.10
Nodes (24): Lg(), Yh(), B(), C(), D(), E(), G(), H() (+16 more)

### Community 82 - "FormParts.tsx"
Cohesion: 0.06
Nodes (66): NewAd_job(), NewAd_rent(), NewAd_sell(), NewAd_service(), EventsScreen(), NewTopicScreen(), ForumSectionScreen(), CategorySheet() (+58 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (43): Ab(), ac(), Bb(), bc(), $c(), Cb(), cc(), de() (+35 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "showToast"
Cohesion: 0.03
Nodes (128): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), listHeader(), tabLabel(), press() (+120 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "features/forum/forum.ts"
Cohesion: 0.09
Nodes (32): ForumScreen(), openSection(), styles, styles, CategoryTile(), styles, FORUM_CATEGORIES, ForumCategory (+24 more)

### Community 90 - "StoryCamera"
Cohesion: 0.27
Nodes (9): AnimatedCircle, StoryCamera(), onCaptureLongPress(), onCapturePress(), onCaptureRelease(), pickFromGallery(), shoot(), startVideo() (+1 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.10
Nodes (44): AdView, buildAdView(), filled(), label(), labels(), money(), Spec, yesNo() (+36 more)

### Community 93 - "admin/format.ts"
Cohesion: 0.16
Nodes (20): banAccount(), unbanAccount(), ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, dayOptions(), logSubline(), MAX_PREVIEW_PHOTOS, offenderBannedText() (+12 more)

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
Nodes (26): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "devSessions.ts"
Cohesion: 0.11
Nodes (27): byCode(), resend(), devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), readTestSessions (+19 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.07
Nodes (34): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), getForumTopics(), setForumBest(), setForumMessageLike() (+26 more)

### Community 102 - "ServiceForm.tsx"
Cohesion: 0.11
Nodes (34): contactFields(), formatPhone(), isPhoneComplete(), Messenger, MESSENGERS, parsePhoneInput(), PHONE_DIGITS, publish() (+26 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.14
Nodes (27): EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX, JOB_COMPANY_MAX (+19 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "Ka"
Cohesion: 0.18
Nodes (35): Ba(), Be(), Ca(), Db(), Eb(), Eg(), Gc(), Hc() (+27 more)

### Community 107 - "MessageBubble"
Cohesion: 0.19
Nodes (21): EventBlock(), FileBlock(), fmt(), GifBlock(), PhotoBlock(), StoryReplyBlock(), styles, TINTS (+13 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "ChatBubble.tsx"
Cohesion: 0.16
Nodes (22): BubbleAttachments(), blockedMessage(), replyPreview(), timeLabel(), ChatBubble(), react(), styles, categoryLabel() (+14 more)

### Community 110 - "FormKit.tsx"
Cohesion: 0.11
Nodes (24): LoginScreen(), submit(), styles, SignupScreen(), chain(), Ymd, AuthFormScreen(), BirthDateField() (+16 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.12
Nodes (26): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+18 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.07
Nodes (25): expo-haptics@~58.0.8, react-native-reanimated@4.7.1, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium() (+17 more)

### Community 114 - "AttachmentParts.tsx"
Cohesion: 0.22
Nodes (16): Attachment, attachmentId(), ATTACHMENTS_MAX, attachmentsPreview(), EXT, FILE_KIND_LABEL, fileAttachment(), FileKind (+8 more)

### Community 115 - "chat.ts"
Cohesion: 0.15
Nodes (13): ForumTopicScreen(), back(), remove(), send(), buildChat(), ChatItem, dayLabel(), dayStart() (+5 more)

### Community 116 - "thread.ts"
Cohesion: 0.16
Nodes (6): ChatRoute(), ChatScreen(), buildThread(), together(), sameDay(), NOW

### Community 117 - "signup.tsx"
Cohesion: 0.16
Nodes (18): GENDERS, styles, displayNameOf(), emptySignupValues, Gender, MIN_AGE, nameError(), SignupErrors (+10 more)

### Community 118 - "chatMedia.ts"
Cohesion: 0.18
Nodes (11): at(), ChatMedia, FILES, LINKS, MediaFile, MediaLink, mediaOf(), MediaPhoto (+3 more)

### Community 119 - "prefs.ts"
Cohesion: 0.36
Nodes (9): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe() (+1 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.12
Nodes (19): expo-sensors@~58.0.5, line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame (+11 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "useColors"
Cohesion: 0.03
Nodes (125): styles, GROUPS, styles, Placeholder(), styles, Step(), styles, styles (+117 more)

### Community 124 - "ads/store.ts"
Cohesion: 0.16
Nodes (14): ads, now, typeOfAd(), Ad, ads, base, listeners, subscribe() (+6 more)

### Community 125 - "weekSchedule.ts"
Cohesion: 0.29
Nodes (7): DayGroup, dayLabel(), dayOptions, daysBetween(), groupSlotsByDay(), startOfDay(), now

### Community 126 - "createWasm"
Cohesion: 0.16
Nodes (17): abort(), _abort(), addOnInit(), addRunDependency(), assert(), createWasm(), instantiateArrayBuffer(), instantiateAsync() (+9 more)

### Community 128 - "north_a_frame"
Cohesion: 0.16
Nodes (8): bridge_shell(), I(), bridges(), north_a(), north_a_frame(), I(), north_n(), north_n_frame()

### Community 129 - "dogleg"
Cohesion: 0.16
Nodes (8): dogleg(), block(), box(), I(), O(), zone(), north_l(), Part

### Community 130 - "places.ts"
Cohesion: 0.15
Nodes (16): obstacleOf(), boxOf(), pointsOf(), Indoor, indoor, maps, MiniMap, near() (+8 more)

### Community 132 - "AdminScreen.tsx"
Cohesion: 0.15
Nodes (14): AdminRoute(), AdminScreen(), ListProps, PostsSection(), RoomsSection(), Section, SECTIONS, STATUSES (+6 more)

### Community 133 - "AdPhoto.tsx"
Cohesion: 0.18
Nodes (14): AdCard(), styles, AdPhoto(), SectionIcon(), styles, cardPrice(), CATALOG_TILES, CatalogTile (+6 more)

### Community 134 - "StoryIcons.tsx"
Cohesion: 0.46
Nodes (7): BrushGlyph(), EyeIcon(), FlashIcon(), FlipCameraIcon(), line(), PhotoIcon(), UndoIcon()

### Community 135 - "profileCache.ts"
Cohesion: 0.23
Nodes (11): DateParts, DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit(), listeners (+3 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.25
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 137 - "GroupInfoScreen.tsx"
Cohesion: 0.21
Nodes (13): GroupRoute(), openHeaderAvatar(), openHeaderTitle(), GroupInfoScreen(), styles, openProfile(), openStories(), RingAvatar() (+5 more)

### Community 138 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 139 - "friends/testData.ts"
Cohesion: 0.23
Nodes (12): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+4 more)

### Community 140 - "MediaScreen"
Cohesion: 0.19
Nodes (11): MediaRoute(), tile(), dm, duration(), MediaScreen(), monthTitle(), PhotoPager(), styles (+3 more)

### Community 141 - "rooms/api.ts"
Cohesion: 0.14
Nodes (18): submit(), castBallot(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins(), setNickname(), setPersonalMute() (+10 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "RoomReportCard.tsx"
Cohesion: 0.18
Nodes (12): banFromRooms(), closeRoomReport(), liftRoomsBan(), BanControl(), Props, blockedUntilText(), roomReporterLabel(), roomTargetLabel() (+4 more)

### Community 146 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "photo.ts"
Cohesion: 0.17
Nodes (13): addAssets(), pickFromGallery(), takePhoto(), uploadCropped(), checkPhoto(), readPhoto(), MEDIA_MAX_BYTES, MEDIA_PURPOSES (+5 more)

### Community 149 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 150 - "messages.ts"
Cohesion: 0.17
Nodes (13): PlaneIcon(), ago(), Chat, MessageBody, mockProfile(), mockStoryGroup(), now, Person (+5 more)

### Community 151 - "themeStore.ts"
Cohesion: 0.23
Nodes (11): ThemeBody(), isThemeChoice(), resolveScheme(), THEME_CHOICES, ThemeChoice, themeChoiceLabel(), emit(), listeners (+3 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "registration.ts"
Cohesion: 0.23
Nodes (8): submit(), parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), fromIsoDate(), toIsoDate(), Signup

### Community 155 - "ZoomPage"
Cohesion: 0.29
Nodes (5): dist(), PhotoViewer(), ZoomPage(), settle(), tap()

### Community 156 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 159 - "likes/service.ts"
Cohesion: 0.08
Nodes (34): likedContext(), likedHref(), ProfileRef, forumTopicPhotos, params, query, registerLikesRoutes(), meOf() (+26 more)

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

### Community 172 - "Перевод интерфейса"
Cohesion: 0.40
Nodes (4): Как писать код, Перевод интерфейса, Проверка, Тексты

### Community 173 - "TabBar.tsx"
Cohesion: 0.07
Nodes (32): TabsLayout(), unstable_settings, TAB_BAR, TabBarSpaceProvider(), CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+24 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "admin/api.test.ts"
Cohesion: 0.22
Nodes (7): dismissPostReport(), listAdminLog(), removeReportedRecord(), author, postReport, roomReport, act()

### Community 177 - "push.web.ts"
Cohesion: 0.40
Nodes (9): base64UrlToBytes(), currentSubscription(), disablePush(), enablePush(), getPushStatus(), isPushPermissionGranted(), isSupported(), PushStatus (+1 more)

### Community 183 - "ErrorText"
Cohesion: 0.04
Nodes (63): AdminList(), LogSection(), getBlocked(), FriendRow(), RowButton(), styles, styles, Suggestions() (+55 more)

### Community 185 - "birth.ts"
Cohesion: 0.42
Nodes (7): ageOn(), formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today

### Community 188 - "core/push.ts"
Cohesion: 0.25
Nodes (7): PushConfigResponse, pushConfigResponseSchema, pushMessageSchema, PushSubscribeRequest, pushSubscribeRequestSchema, PushUnsubscribeRequest, pushUnsubscribeRequestSchema

### Community 191 - "SessionProvider"
Cohesion: 0.38
Nodes (6): expo-secure-store@~58.0.3, SessionProvider(), clearToken(), loadToken(), saveToken(), expo-secure-store

### Community 195 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 196 - "storyBackgrounds.ts"
Cohesion: 0.53
Nodes (4): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, STORY_TEXT_BGS

### Community 198 - "banText.ts"
Cohesion: 0.73
Nodes (4): banDateText(), banDateTimeText(), pausedBodyText(), pausedUntilText()

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1673 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `VoiceMenu.tsx`, `FullCatalogHome.tsx`, `AdminScreen.tsx`, `compose.tsx`, `AdPhoto.tsx`, `posts/api.ts`, `HelpBody.tsx`, `GroupInfoScreen.tsx`, `components.tsx`, `sort.ts`, `MediaScreen`, `rooms/api.ts`, `useSignedIn`, `lib/push.ts`, `RoomReportCard.tsx`, `photo.ts`, `BirthDatePicker`, `AccountPages.tsx`, `request`, `useReduceMotion`, `messages.ts`, `registration.ts`, `ZoomPage`, `themeStore.ts`, `i18n/index.ts`, `likes/service.ts`, `Перевод интерфейса`, `features/events/events.ts`, `Группа 46`, `FilterSheet.tsx`, `TabBar.tsx`, `push.web.ts`, `eventsView.ts`, `NotificationsScreen.tsx`, `VoiceHome.tsx`, `ErrorText`, `birth.ts`, `ads.ts`, `notifications.ts`, `demoComments.ts`, `[item].tsx`, `banText.ts`, `FormParts.tsx`, `ma`, `AvatarCropper.tsx`, `showToast`, `features/forum/forum.ts`, `StoryCamera`, `RentForm.tsx`, `admin/format.ts`, `notifications/format.test.ts`, `devSessions.ts`, `forum/store.ts`, `ServiceForm.tsx`, `JobForm.tsx`, `Ka`, `MessageBubble`, `ChatBubble.tsx`, `FormKit.tsx`, `AddressField.tsx`, `AttachmentParts.tsx`, `chat.ts`, `thread.ts`, `signup.tsx`, `Emblem.tsx`, `useColors`, `weekSchedule.ts`?**
  _High betweenness centrality (0.224) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `VoiceMenu.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0927536231884058 - nodes in this community are weakly interconnected._
- **Why does `react` connect `useColors` to `VoiceMenu.tsx`, `FullCatalogHome.tsx`, `AdminScreen.tsx`, `compose.tsx`, `AdPhoto.tsx`, `profileCache.ts`, `HelpBody.tsx`, `components.tsx`, `MediaScreen`, `rooms/api.ts`, `useSignedIn`, `lib/push.ts`, `RoomReportCard.tsx`, `AccountPages.tsx`, `themeStore.ts`, `useReduceMotion`, `useFeed.ts`, `i18n/index.ts`, `mobile/package.json`, `TabBar.tsx`, `Группа 46`, `FilterSheet.tsx`, `eventsView.ts`, `NotificationsScreen.tsx`, `VoiceHome.tsx`, `ErrorText`, `ads.ts`, `notifications.ts`, `t`, `demoComments.ts`, `[item].tsx`, `FormParts.tsx`, `AvatarCropper.tsx`, `showToast`, `features/forum/forum.ts`, `Map3DScreen.tsx`, `RentForm.tsx`, `admin/format.ts`, `notifications/format.test.ts`, `Scene.tsx`, `devSessions.ts`, `forum/store.ts`, `ServiceForm.tsx`, `JobForm.tsx`, `MessageBubble`, `ChatBubble.tsx`, `FormKit.tsx`, `AddressField.tsx`, `StoryCanvas.tsx`, `signup.tsx`, `prefs.ts`, `MapChrome.tsx`, `Emblem.tsx`, `ads/store.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._