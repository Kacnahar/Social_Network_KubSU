# Graph Report - Social_Network_KubSU  (2026-12-05)

## Corpus Check
- 677 files · ~594,135 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .example 2, .wasm 1)

## Summary
- 5772 nodes · 19529 edges · 219 communities (158 shown, 61 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 613 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `cde900f2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- banText.ts
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- messages/messages.ts
- FormParts.tsx
- useColors
- src/index.ts
- stories/stories.ts
- client.ts
- call.tsx
- messages/service.ts
- i18n.test.mjs
- src/index.ts
- t
- StoryTextComposer.tsx
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- realtime.ts
- posts/service.ts
- useSignedIn
- request
- AdminScreen.tsx
- core/routes.ts
- Документы: три личности и качество
- admin/service.ts
- devDependencies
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
- features/rooms/moderation.ts
- ParticipantActions.tsx
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- admin.ts
- Группа 52
- VoiceHome.tsx
- profile/service.ts
- PhotoRow.tsx
- AdForm.tsx
- Группа 57
- ads.ts
- StoryEditor.tsx
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- schema/messages.ts
- math
- build
- StoryViewer.tsx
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
- JobForm.tsx
- ma
- terrain.ts
- AvatarCropper.tsx
- messages/service.ts
- resources.ts
- draco_decoder.js
- sort.ts
- devDependencies
- Map3DScreen.tsx
- RentForm.tsx
- PostReportCard.tsx
- c
- notifications/format.test.ts
- build_campus.py
- W
- Scene.tsx
- rooms/api.ts
- dependencies
- forum/store.ts
- src/rooms/moderation.ts
- JobForm.tsx
- cone
- map3d-osm.mjs
- profile.ts
- ChatScreen.tsx
- build-addresses.py
- react
- FormKit.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- forum-topic.tsx
- createLatestSaver
- createRedisBus
- signup.tsx
- RoomReportCard.tsx
- PhoneSection.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/store.ts
- features/events/events.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- @electric-sql/pglite
- @types/node@^22.0.0
- StoryCamera.tsx
- StoryEditor
- persona/service.ts
- friends.ts
- FriendsScreen
- friends/testData.ts
- admin/api.test.ts
- t
- types.ts
- 3D-карта: какие фото нужны
- stairs
- BirthDatePicker
- rooms/voice.ts
- korp_l
- Comments.tsx
- friends/api.ts
- createLiveKitGateway
- scripts
- callRuntimeCallbacks
- SessionContextValue
- ZoomPage
- privacyApi.ts
- Db
- Props
- Shared
- likes/service.ts
- design-screen.md
- PostWithCommentsProps
- Props
- greetingText.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- react-native
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- Options
- zoneProps
- friends-of.tsx
- authStart
- CategorySheet
- RoomControlsProps
- ItemProps
- Scroller
- can
- chain
- Props
- Props
- QuickAction
- Props
- CommentListProps
- devSessions.ts
- Props
- Props
- CircleProps
- LikedScreen.tsx
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- ProfileFormProps
- expo-blur
- expo-constants
- expo-gl@~58.0.4
- Feed
- expo-glass-effect
- Props
- expo-image-manipulator
- expo-notifications
- security-reviewer.md
- Перед запуском
- expo-sensors
- Props
- Props
- i18next
- VoteBanner.tsx
- livekit-client
- react-native-web@^0.21.4
- @react-three/fiber
- three

## God Nodes (most connected - your core abstractions)
1. `t()` - 574 edges
2. `useColors()` - 395 edges
3. `ha()` - 234 edges
4. `react-native` - 198 edges
5. `react` - 190 edges
6. `useSignedIn()` - 164 edges
7. `type` - 145 edges
8. `ja()` - 144 edges
9. `request()` - 134 edges
10. `Button()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/api-builder.md → packages/shared/src/core/roles.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (219 total, 61 thin omitted)

### Community 0 - "banText.ts"
Cohesion: 0.73
Nodes (4): banDateText(), banDateTimeText(), pausedBodyText(), pausedUntilText()

### Community 1 - "moderation/service.ts"
Cohesion: 0.05
Nodes (49): closeFinishedRooms(), joinSlot(), leaveRoom(), pickRoom(), Room, RoomDeps, roomNotOpen(), voiceUnavailable() (+41 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.12
Nodes (30): CatalogScreen(), styles, AdRow(), useAds(), AskGlyph(), BriefcaseGlyph(), ChatGlyph(), HomeGlyph() (+22 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/messages.ts"
Cohesion: 0.05
Nodes (52): Deps, idParam, attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent, CONVERSATIONS_PAGE_SIZE (+44 more)

### Community 5 - "FormParts.tsx"
Cohesion: 0.08
Nodes (39): NewAd_sell(), NewTopicScreen(), FIELD_HEIGHT, Props, styles, CheckLine(), ChoiceRow(), DescriptionField() (+31 more)

### Community 6 - "useColors"
Cohesion: 0.04
Nodes (76): adsCountText(), sinceText(), CategoryTile(), ActionButton(), AmenityGrid(), Badges(), BottomBar(), ExpandableText() (+68 more)

### Community 7 - "src/index.ts"
Cohesion: 0.04
Nodes (62): LoadState, StoriesScreen(), blockUser(), blocked, emit(), listeners, markBlocked(), subscribe() (+54 more)

### Community 8 - "stories/stories.ts"
Cohesion: 0.06
Nodes (31): createPhotoStoryRequestSchema, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place (+23 more)

### Community 9 - "client.ts"
Cohesion: 0.02
Nodes (77): sourceFiles(), AppDeps, buildApp(), errorBody(), serverDir, VapidConfig, AccountStanding, dateFormat (+69 more)

### Community 10 - "call.tsx"
Cohesion: 0.06
Nodes (46): AdScreen(), Navigation(), RootLayout(), ThemedStatusBar(), PostScreen(), VerifyScreen(), JoinState, NicknameGate() (+38 more)

### Community 11 - "messages/service.ts"
Cohesion: 0.13
Nodes (26): registerMessagesRoutes(), accountOf(), me(), afterSend(), cannotWrite(), cleanFileName(), deleteMessage(), editMessage() (+18 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.14
Nodes (11): ALLOWED, codeFiles(), flatten(), load(), localesDir, src, photo(), setup() (+3 more)

### Community 13 - "src/index.ts"
Cohesion: 0.03
Nodes (90): newPost(), newReportedPost(), ScheduleConfig, resetCredentialAttempts(), STUDENT, STUDENT, TEACHER, Group (+82 more)

### Community 14 - "t"
Cohesion: 0.03
Nodes (117): MyProfileScreen(), styles, RoleIcon(), styles, ageOn(), DateParts, formatDate(), ageLabel() (+109 more)

### Community 15 - "StoryTextComposer.tsx"
Cohesion: 0.09
Nodes (25): DEFAULT_PHOTO, FONT_STYLE, mono, OverlayCanvas(), OverlayObject, PhotoBackdrop(), Place, Placed() (+17 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.15
Nodes (21): getNotificationSettings(), registerPushDevice(), removePushDevice(), saveNotificationSettings(), enable(), GROUP_LABEL, PauseChoice, SoonRow() (+13 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.14
Nodes (23): clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles, VerticalSlider() (+15 more)

### Community 20 - "realtime.ts"
Cohesion: 0.10
Nodes (20): BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket(), clearHistory(), emit(), emitPresence() (+12 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.07
Nodes (63): notBlockedWith(), userNotFound(), canSeeContent(), privateAccount(), visibleAuthor(), cursorQuery, cursorQuery, idParam (+55 more)

### Community 22 - "useSignedIn"
Cohesion: 0.05
Nodes (75): confirmRemove(), decline(), useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), FRIEND_TITLE, FriendButton(), press() (+67 more)

### Community 23 - "request"
Cohesion: 0.05
Nodes (64): addAssets(), pickFromGallery(), takePhoto(), setCommentLike(), like(), Options, uploadCropped(), createStory() (+56 more)

### Community 24 - "AdminScreen.tsx"
Cohesion: 0.15
Nodes (17): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+9 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (117): Config, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, loadConfig(), changePassword(), checkCurrentPassword(), codeAlreadySent() (+109 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.05
Nodes (52): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), ReportParams, statusQuery, StatusQuery (+44 more)

### Community 28 - "devDependencies"
Cohesion: 0.12
Nodes (15): devDependencies, drizzle-kit@^0.31.11, tsx@^4.0.0, @types/pg@^8.23.1, @types/web-push@^3.6.4, @types/ws@^8.18.2, typescript@~6.0.3, vitest@^4.0.0 (+7 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "i18n/index.ts"
Cohesion: 0.04
Nodes (74): SettingsScreen(), styles, ThemeBody(), AdCard(), styles, AdPhoto(), SectionIcon(), styles (+66 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.09
Nodes (22): @app/shared@workspace:*, expo@~58.0.26, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-device@~58.0.5, expo-linear-gradient@~58.0.4, expo-linking@~58.0.17, @react-native-community/datetimepicker@9.2.1 (+14 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.08
Nodes (50): deleteAccount(), purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), ALLOWED_FORMATS, deleteMedia(), MediaDeps (+42 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.05
Nodes (82): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+74 more)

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
Nodes (74): ha(), Ae(), ag(), ah(), $b(), Be(), bg(), bh() (+66 more)

### Community 43 - "Группа 43"
Cohesion: 0.20
Nodes (14): Лента: GET /v1/feed, Фото: POST /v1/media, GET /v1/media/:id, Посты: /v1/posts/* (лайки, комментарии, жалобы), Истории: /v1/stories/*, accounts — закрытый аккаунт, persona_links — мост (читает только core/identity), Лента — без своих таблиц, Группы таблиц: ядро, комнаты, мост, посты/истории (+6 more)

### Community 44 - "Группа 44"
Cohesion: 0.13
Nodes (14): engines, node, name, packageManager, private, scripts, check, db:seed (+6 more)

### Community 45 - "features/rooms/moderation.ts"
Cohesion: 0.26
Nodes (13): clockOptions, dayOptions, formatBlockedUntil(), isInFuture(), kickButtonTitle(), kickFor(), minutesLeft(), muteFor() (+5 more)

### Community 46 - "ParticipantActions.tsx"
Cohesion: 0.17
Nodes (11): Mode, Props, styles, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported (+3 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.08
Nodes (57): AdFilters, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES, FilterCategory (+49 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.04
Nodes (81): listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, badRequest(), cursorSchema (+73 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.11
Nodes (30): EventsScreen(), styles, attendEvent(), getEvents(), unattendEvent(), EventCard(), styles, coverUri() (+22 more)

### Community 51 - "admin.ts"
Cohesion: 0.11
Nodes (20): ADMIN_ACTION_LABEL, ADMIN_ACTIONS, ADMIN_PAGE_SIZE, AdminAccountBanRequest, adminAccountBanRequestSchema, AdminAction, AdminLogEntry, adminLogEntrySchema (+12 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.05
Nodes (58): VoiceScreen(), useMessagesUnread(), ChecksIcon(), CopyIcon(), FileIcon(), ForwardIcon(), line(), MicIcon() (+50 more)

### Community 54 - "profile/service.ts"
Cohesion: 0.07
Nodes (60): whoIs(), forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), authenticate(), unauthorized(), idParam (+52 more)

### Community 55 - "PhotoRow.tsx"
Cohesion: 0.24
Nodes (7): Drag, isMouseEvent(), PhotoRow(), photoTouch, styles, Thumb(), movePhoto()

### Community 56 - "AdForm.tsx"
Cohesion: 0.13
Nodes (17): AdForm(), pickPhotos(), publish(), styles, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_PHOTOS_MAX, AD_TITLE_MAX (+9 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.07
Nodes (46): ListSection(), SectionScreen(), styles, AdRowProps, styles, Ad, AD_CATEGORIES, AD_FILTERS (+38 more)

### Community 59 - "StoryEditor.tsx"
Cohesion: 0.15
Nodes (17): Brush, BRUSH_LABEL, BRUSHES, Props, styles, BrushGlyph(), EyeIcon(), FlashIcon() (+9 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.09
Nodes (24): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+16 more)

### Community 65 - "schema/messages.ts"
Cohesion: 0.18
Nodes (9): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions, MESSAGE_REACTIONS, MessageGif (+1 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "StoryViewer.tsx"
Cohesion: 0.09
Nodes (32): categoryLabel(), isSolved(), PinIcon(), TickIcon(), styles, TeacherBadge(), TopicBody(), styles (+24 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.11
Nodes (36): NewAd_service(), contactFields(), FieldHint(), InlineSelect(), SectionLabel(), publish(), districtLabel(), publish() (+28 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "messages/service.ts"
Cohesion: 0.10
Nodes (30): hasBlocked(), badRequest(), checkShare(), missing(), ConversationRow, cursorSchema, decodeCursor(), encodeCursor() (+22 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.20
Nodes (7): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE

### Community 90 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.07
Nodes (52): NewAd_rent(), AdType, AdView, buildAdView(), filled(), label(), labels(), money() (+44 more)

### Community 93 - "PostReportCard.tsx"
Cohesion: 0.17
Nodes (19): banAccount(), unbanAccount(), ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, dayOptions(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+11 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications/format.test.ts"
Cohesion: 0.17
Nodes (15): key(), readDevice(), sessionMark(), writeDevice(), ACTIONS, notificationParts(), notificationText(), anna (+7 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "rooms/api.ts"
Cohesion: 0.12
Nodes (9): reportToAdmins(), setPersonalMute(), startVote(), voteBusyHint(), ParticipantActions(), confirmVote(), run(), sendReport() (+1 more)

### Community 100 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, expo-document-picker@~58.0.5, expo-haptics@~58.0.8, expo-image-picker@~58.0.10, expo-media-library@~58.0.14, expo-router@~58.0.32, expo-secure-store@~58.0.3, expo-status-bar@~58.0.5 (+17 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.09
Nodes (31): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), getForumTopics(), setForumBest(), setForumMessageLike() (+23 more)

### Community 102 - "src/rooms/moderation.ts"
Cohesion: 0.12
Nodes (19): activeVoteSchema, AUTOBAN_DAYS, AUTOBAN_KICKS, AUTOBAN_WINDOW_DAYS, KICK_BLOCK_HOURS, KICK_MIN_VOTES, kickVotesNeeded(), MUTE_MINUTES (+11 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.11
Nodes (31): NewAd_job(), Employment, EMPLOYMENTS, emptyJobDraft(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX (+23 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.10
Nodes (17): dateOnlySchema, DEFAULT_PROFILE_PRIVACY, myProfileResponseSchema, PrivacyResponse, PROFILE_COURSE_MAX, PROFILE_DEPARTMENT_MAX, PROFILE_FACULTY_MAX, PROFILE_LINK_MAX (+9 more)

### Community 107 - "ChatScreen.tsx"
Cohesion: 0.03
Nodes (122): ChatRoute(), MessagesScreen(), searchable(), SearchScreen(), loadMore(), note(), share(), clearHistory() (+114 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "react"
Cohesion: 0.04
Nodes (64): MediaRoute(), getConversation(), getMedia(), dm, domainOf(), MediaScreen(), loadMore(), monthTitle() (+56 more)

### Community 110 - "FormKit.tsx"
Cohesion: 0.14
Nodes (20): LoginScreen(), styles, SignupScreen(), Ymd, AuthFormScreen(), BirthDateField(), CalendarGlyph(), CheckLine() (+12 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.13
Nodes (25): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+17 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.08
Nodes (23): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+15 more)

### Community 114 - "forum-topic.tsx"
Cohesion: 0.05
Nodes (87): ForumTopicScreen(), back(), remove(), send(), styles, PhotoViewer(), BubbleAttachments(), DraftStrip() (+79 more)

### Community 115 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.12
Nodes (25): GENDERS, styles, parseSignupRole(), SIGNUP_STEPS, SignupRole, displayNameOf(), emptySignupValues, Gender (+17 more)

### Community 118 - "RoomReportCard.tsx"
Cohesion: 0.17
Nodes (14): banFromRooms(), closeRoomReport(), liftRoomsBan(), BanControl(), Props, blockedUntilText(), roomReporterLabel(), roomTargetLabel() (+6 more)

### Community 119 - "PhoneSection.tsx"
Cohesion: 0.22
Nodes (13): formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS, phoneDigitsOf() (+5 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.13
Nodes (17): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame, OrbitDot() (+9 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/store.ts"
Cohesion: 0.16
Nodes (17): ads, base, listeners, subscribe(), author(), base, hoursAgo(), testAdsForFilters() (+9 more)

### Community 125 - "features/events/events.ts"
Cohesion: 0.20
Nodes (11): EventRow(), styles, EVENT_FILTERS, EventFilter, formatEventDate(), pad(), list, now (+3 more)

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

### Community 134 - "StoryCamera.tsx"
Cohesion: 0.10
Nodes (25): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+17 more)

### Community 135 - "StoryEditor"
Cohesion: 0.21
Nodes (12): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+4 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.22
Nodes (16): isUniqueViolation(), changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname() (+8 more)

### Community 137 - "friends.ts"
Cohesion: 0.12
Nodes (16): Audience, AUDIENCES, audienceSchema, EndSessionsResponse, friendItemSchema, FriendRequests, FriendshipResponse, FRIENDSHIPS (+8 more)

### Community 138 - "FriendsScreen"
Cohesion: 0.20
Nodes (5): FriendsScreen(), goTo(), tabLabel(), Placeholder(), PeopleIcon()

### Community 139 - "friends/testData.ts"
Cohesion: 0.15
Nodes (18): getMentionable(), FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW (+10 more)

### Community 140 - "admin/api.test.ts"
Cohesion: 0.25
Nodes (6): dismissPostReport(), removeReportedRecord(), author, postReport, roomReport, act()

### Community 141 - "t"
Cohesion: 0.04
Nodes (99): publish(), submit(), run(), save(), GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles (+91 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 146 - "rooms/voice.ts"
Cohesion: 0.22
Nodes (3): call, voiceSupported, Call

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "Comments.tsx"
Cohesion: 0.06
Nodes (49): ComposeScreen(), cancel(), close(), PostWithComments(), GifBrowser(), GifPicker(), GifPreview(), GifSheet() (+41 more)

### Community 149 - "friends/api.ts"
Cohesion: 0.25
Nodes (7): getFriendRequests(), getFriends(), friendRequestsSchema, Friendship, friendshipResponseSchema, friendsListSchema, mentionableSchema

### Community 151 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 155 - "privacyApi.ts"
Cohesion: 0.29
Nodes (6): endSessionsResponseSchema, LoginEvent, loginHistorySchema, privacyResponseSchema, ProfilePrivacy, UpdatePrivacyRequest

### Community 156 - "Db"
Cohesion: 0.11
Nodes (32): idParam, registerEventsRoutes(), createEvent(), deleteEvent(), EventRow, getEvent(), hourAt(), listEvents() (+24 more)

### Community 159 - "likes/service.ts"
Cohesion: 0.09
Nodes (28): ProfileRef, forumTopicPhotos, params, query, registerLikesRoutes(), meOf(), Cursor, cursorSchema (+20 more)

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

### Community 169 - "react-native"
Cohesion: 0.04
Nodes (88): CHOICES, NewAdChooser(), styles, GROUPS, ScheduleScreen(), styles, CommentsDemoScreen(), styles (+80 more)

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
Cohesion: 0.09
Nodes (26): TAB_BAR, CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon(), LABELS, styles, TabBar() (+18 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 177 - "friends-of.tsx"
Cohesion: 0.23
Nodes (9): accept(), FriendsOfScreen(), action(), add(), setFriendship(), State, styles, addFriend() (+1 more)

### Community 178 - "authStart"
Cohesion: 0.50
Nodes (4): byCode(), submit(), toSignup(), authStart()

### Community 179 - "CategorySheet"
Cohesion: 0.83
Nodes (4): CategorySheet(), back(), choose(), go()

### Community 183 - "can"
Cohesion: 0.06
Nodes (47): ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, listHeader(), TabsLayout(), unstable_settings (+39 more)

### Community 191 - "devSessions.ts"
Cohesion: 0.18
Nodes (19): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record, seedTestContent(), Store (+11 more)

### Community 195 - "LikedScreen.tsx"
Cohesion: 0.07
Nodes (45): NotificationsRoute(), FeedScreen(), styles, getMyLike(), getMyLikes(), FILTERS, keyOf(), LikedScreen() (+37 more)

### Community 208 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 209 - "Перед запуском"
Cohesion: 0.50
Nodes (3): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Перед запуском

### Community 214 - "VoteBanner.tsx"
Cohesion: 0.24
Nodes (8): castBallot(), secondsLeft(), voteAboutMeText(), Props, styles, VoteBanner(), support(), ActiveVote

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1715 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **61 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `banText.ts`, `FullCatalogHome.tsx`, `FormParts.tsx`, `useColors`, `src/index.ts`, `StoryCamera.tsx`, `StoryEditor`, `call.tsx`, `FriendsScreen`, `friends/testData.ts`, `t`, `StoryTextComposer.tsx`, `lib/push.ts`, `BirthDatePicker`, `rooms/voice.ts`, `StoryOverlayView.tsx`, `Comments.tsx`, `useSignedIn`, `request`, `AdminScreen.tsx`, `ZoomPage`, `i18n/index.ts`, `greetingText.ts`, `react-native`, `Перевод интерфейса`, `features/rooms/moderation.ts`, `ParticipantActions.tsx`, `FilterSheet.tsx`, `TabBar.tsx`, `friends-of.tsx`, `eventsView.ts`, `authStart`, `VoiceHome.tsx`, `can`, `AdForm.tsx`, `PhotoRow.tsx`, `ads.ts`, `StoryEditor.tsx`, `LikedScreen.tsx`, `StoryViewer.tsx`, `JobForm.tsx`, `ma`, `AvatarCropper.tsx`, `VoteBanner.tsx`, `sort.ts`, `RentForm.tsx`, `PostReportCard.tsx`, `c`, `notifications/format.test.ts`, `rooms/api.ts`, `forum/store.ts`, `JobForm.tsx`, `ChatScreen.tsx`, `react`, `FormKit.tsx`, `AddressField.tsx`, `forum-topic.tsx`, `signup.tsx`, `RoomReportCard.tsx`, `PhoneSection.tsx`, `Emblem.tsx`, `features/events/events.ts`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `moderation/service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045098039215686274 - nodes in this community are weakly interconnected._
- **Why does `ha()` connect `ha` to `v`, `draco_wasm_wrapper.js`, `ma`, `draco_decoder.js`, `c`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._