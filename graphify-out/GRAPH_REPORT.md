# Graph Report - Social_Network_KubSU  (2026-12-06)

## Corpus Check
- 695 files · ~638,482 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6101 nodes · 20454 edges · 208 communities (160 shown, 48 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 630 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `0e2c61d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- posts/posts.ts
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- messages/messages.ts
- FormParts.tsx
- useColors
- react
- stories/stories.ts
- main.ts
- call.tsx
- dateFormat
- i18n.test.mjs
- src/index.ts
- t
- schema/stories.ts
- auth.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- search/service.ts
- posts/service.ts
- AccountPages.tsx
- lib/api.ts
- MessageBubble.tsx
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
- voice.web.ts
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- request
- Группа 52
- mocks/voice.ts
- attachments.ts
- messages/live.ts
- gifsru.ts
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
- relativeTime.test.ts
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
- likes.ts
- Map3DScreen.tsx
- RentForm.tsx
- PostReportCard.tsx
- c
- notifications.ts
- build_campus.py
- W
- Scene.tsx
- rooms/api.ts
- useComments
- src/forum/forum.ts
- src/rooms/moderation.ts
- JobForm.tsx
- cone
- map3d-osm.mjs
- profile.ts
- ChatScreen.tsx
- build-addresses.py
- VoiceMenu.tsx
- t
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- forum-topic.tsx
- createLatestSaver
- createRedisBus
- signup.tsx
- gifs/routes.ts
- PhoneSection.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/store.ts
- schema/forum.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- Map3DScreen.tsx
- A
- @electric-sql/pglite
- @types/node@^22.0.0
- StoryCamera.tsx
- StoryEditor
- MediaScreen.tsx
- adDetail.ts
- schema/rooms.ts
- friends/testData.ts
- uploadMedia
- settingsContent.ts
- types.ts
- 3D-карта: какие фото нужны
- stairs
- weekSchedule.ts
- core.ts
- korp_l
- AboutBody.tsx
- usePersona.ts
- createLiveKitGateway
- scripts
- callRuntimeCallbacks
- SessionContextValue
- ZoomPage
- ProfileBody.tsx
- Db
- Props
- Shared
- app.ts
- design-screen.md
- PostWithCommentsProps
- Props
- VoiceMic.tsx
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
- StoryViewer
- friends-of.tsx
- verification.ts
- pages.tsx
- RoomControlsProps
- scheduleExample.ts
- Scroller
- FakeVoice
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
- NotificationsScreen.tsx
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- ProfileFormProps
- PostCardProps
- slotTime.test.ts
- LatestSaver
- useFeed.ts
- security-reviewer.md
- Перед запуском
- ChatComposer.tsx
- Props

## God Nodes (most connected - your core abstractions)
1. `t()` - 582 edges
2. `useColors()` - 396 edges
3. `ha()` - 234 edges
4. `react-native` - 199 edges
5. `react` - 192 edges
6. `useSignedIn()` - 166 edges
7. `type` - 145 edges
8. `ja()` - 144 edges
9. `request()` - 139 edges
10. `Button()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Устройство проекта` --references--> `findAdmin()`  [INFERRED]
  .claude/agents/app-connector.md → apps/server/src/admin/service.ts
- `Устройство проекта` --references--> `findAdmin()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/admin/service.ts
- `Устройство проекта` --references--> `findAdmin()`  [INFERRED]
  .claude/agents/security-reviewer.md → apps/server/src/admin/service.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (208 total, 48 thin omitted)

### Community 0 - "posts/posts.ts"
Cohesion: 0.05
Nodes (48): deleteComment(), deletePost(), getCommentReplies(), getPost(), getProfilePosts(), getProfileReplies(), likePost(), reportComment() (+40 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.03
Nodes (81): DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, ScheduleConfig, VoiceConfig, deletePersonaOfAccount(), findPersonaId(), getOrCreatePersonaId() (+73 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.06
Nodes (55): CatalogScreen(), styles, AdRow(), AdRowProps, styles, AskGlyph(), BriefcaseGlyph(), ChatGlyph() (+47 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/messages.ts"
Cohesion: 0.03
Nodes (58): deleteMessage(), editMessage(), getMessages(), markRead(), page(), reactToMessage(), loadOlder(), Deps (+50 more)

### Community 5 - "FormParts.tsx"
Cohesion: 0.07
Nodes (49): NewAd_sell(), NewTopicScreen(), CategorySheet(), back(), choose(), go(), Group, styles (+41 more)

### Community 6 - "useColors"
Cohesion: 0.03
Nodes (103): CommentsDemoScreen(), ComposeScreen(), cancel(), close(), publish(), takePhoto(), PostWithComments(), AdCard() (+95 more)

### Community 7 - "react"
Cohesion: 0.03
Nodes (153): AdminRoute(), Picked, styles, State, styles, styles, FRIEND_TITLE, FriendButton() (+145 more)

### Community 8 - "stories/stories.ts"
Cohesion: 0.07
Nodes (27): createPhotoStoryRequestSchema, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place (+19 more)

### Community 9 - "main.ts"
Cohesion: 0.06
Nodes (17): VapidConfig, ConsoleMailer, Mailer, DiskMediaStorage, MediaStorage, MemoryMediaStorage, createExpoPushGateway(), createWebPushGateway() (+9 more)

### Community 10 - "call.tsx"
Cohesion: 0.14
Nodes (21): JoinState, Room(), toggleHand(), RoomFrame(), RoomNote(), styles, getRoomState(), getSlots() (+13 more)

### Community 11 - "dateFormat"
Cohesion: 0.10
Nodes (27): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, sameDay(), askDelete(), monthTitle() (+19 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "src/index.ts"
Cohesion: 0.03
Nodes (69): sourceFiles(), serverDir, loadConfig(), resetCredentialAttempts(), STUDENT, STUDENT, TEACHER, Group (+61 more)

### Community 14 - "t"
Cohesion: 0.04
Nodes (84): useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), NicknameGate(), RoomScreen(), RoleIcon(), styles, useHandle() (+76 more)

### Community 15 - "schema/stories.ts"
Cohesion: 0.15
Nodes (8): stories, storyLayerMedia, storyReplies, storyViews, STORY_MEDIA_TYPES, STORY_TEXT_BGS, STORY_VISIBILITIES, StoryOverlay

### Community 16 - "auth.ts"
Cohesion: 0.06
Nodes (33): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AuthPasswordLoginRequest, authPasswordLoginRequestSchema, authStartRequestSchema, AuthVerifyRequest (+25 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.08
Nodes (38): CHROME_DIM, CHROME_ICON, ChromeButton(), chromeText, styles, clamp01(), ColorRow(), HueSlider() (+30 more)

### Community 20 - "search/service.ts"
Cohesion: 0.08
Nodes (27): blockUser(), badCursor(), escapeLike(), matchOf(), nameExpr, searchPeople(), usernameExpr, BLOCKED_PAGE_SIZE (+19 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.04
Nodes (111): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+103 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.13
Nodes (32): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+24 more)

### Community 23 - "lib/api.ts"
Cohesion: 0.06
Nodes (40): authGuest(), authLogin(), checkUsername(), fetchHealth(), getProfileById(), getPushConfig(), logout(), networkError() (+32 more)

### Community 24 - "MessageBubble.tsx"
Cohesion: 0.12
Nodes (24): timeLabel(), AttachmentsBlock(), GifBlock(), photoUri(), ShareBlock(), styles, toAttachments(), openPhoto() (+16 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (135): Config, AccountStanding, dateFormat, deleteAccount(), forbidden(), getAccountStanding(), isBanned(), requireCapability() (+127 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.07
Nodes (45): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+37 more)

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
Nodes (81): SettingsScreen(), styles, ThemeBody(), styles, WelcomeScreen(), enterAsGuest(), SectionIcon(), styles (+73 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (78): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+70 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.08
Nodes (37): purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), purgeOldNotifications(), removeNotificationsFor(), purgeAbandonedGuests() (+29 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.07
Nodes (70): findAdmin(), blockSidesOf(), hasBlocked(), notBlockedBy(), cleanFileName(), nameForType(), notifySafely(), findProfileId() (+62 more)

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
Cohesion: 0.15
Nodes (17): castBallot(), clockOptions, dayOptions, kickButtonTitle(), kickFor(), muteFor(), noVotesText(), secondsLeft() (+9 more)

### Community 46 - "voice.web.ts"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (66): AdFilters, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES, FilterCategory (+58 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.09
Nodes (36): listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, badRequest(), cursorSchema (+28 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.18
Nodes (14): share(), coverSeed(), EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL, eventDay(), EventGroup, EventGroupKey, eventLine() (+6 more)

### Community 51 - "request"
Cohesion: 0.08
Nodes (37): banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports(), listRoomReports() (+29 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "mocks/voice.ts"
Cohesion: 0.13
Nodes (18): ADJECTIVES, ANCHOR, ANIMALS, at(), cycleVoiceMode(), formatCountdown(), formatRemaining(), listeners (+10 more)

### Community 54 - "attachments.ts"
Cohesion: 0.14
Nodes (28): BubbleAttachments(), DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment, attachmentId() (+20 more)

### Community 55 - "messages/live.ts"
Cohesion: 0.10
Nodes (22): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+14 more)

### Community 56 - "gifsru.ts"
Cohesion: 0.10
Nodes (23): Call, createGifsRuProvider(), call(), load(), login(), tokenOf(), imageOnly(), MediaObject (+15 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (51): AdForm(), pickPhotos(), publish(), styles, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS (+43 more)

### Community 59 - "StoryEditor.tsx"
Cohesion: 0.11
Nodes (21): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Brush, BRUSH_LABEL, BRUSHES, Props, styles, Glyph() (+13 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.06
Nodes (48): fetchGifs(), GifBrowser(), loadMore(), onScroll(), GifSheet(), GifTile(), styles, appendGifs() (+40 more)

### Community 65 - "schema/messages.ts"
Cohesion: 0.14
Nodes (9): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions, MESSAGE_REACTIONS, MessageGif (+1 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.10
Nodes (35): NewAd_service(), toggleChoice(), FieldHint(), InlineSelect(), MultiChoiceRow(), SectionLabel(), asksAudience(), emptyServiceDraft() (+27 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.08
Nodes (48): obstacleOf(), boxOf(), pointsOf(), bounds, square, indoor, pitches, ModelPlace (+40 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "messages/service.ts"
Cohesion: 0.05
Nodes (63): TYPE_EXTENSIONS, registerMessagesSocket(), registerMessagesRoutes(), accountOf(), me(), afterSend(), badRequest(), cannotWrite() (+55 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 90 - "likes.ts"
Cohesion: 0.11
Nodes (21): getMyLike(), getMyLikes(), keyOf(), open(), useLikes(), drop(), more(), likedContext() (+13 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.12
Nodes (21): BODY_RADIUS, Controls, EYE_HEIGHT, FOV, MapMode, WALK_SPEED, Box, clamp() (+13 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.12
Nodes (36): NewAd_rent(), DISTRICTS, DistrictSheet(), AMENITIES, AUDIENCES, DistrictChoice, districtLabel(), emptyRentDraft() (+28 more)

### Community 93 - "PostReportCard.tsx"
Cohesion: 0.16
Nodes (19): ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), logSubline(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+11 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications.ts"
Cohesion: 0.05
Nodes (57): expo-notifications@~58.1.11, expo-secure-store@~58.0.3, getNotifications(), getNotificationSettings(), registerPushDevice(), removePushDevice(), saveNotificationSettings(), key() (+49 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): clampOrbit(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "rooms/api.ts"
Cohesion: 0.14
Nodes (14): reportToAdmins(), setPersonalMute(), startVote(), voteBusyHint(), Mode, ParticipantActions(), confirmVote(), run() (+6 more)

### Community 100 - "useComments"
Cohesion: 0.13
Nodes (22): getComments(), setCommentLike(), flatten(), merge(), remember(), rootOf(), useComments(), drop() (+14 more)

### Community 101 - "src/forum/forum.ts"
Cohesion: 0.04
Nodes (55): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), getForumTopics() (+47 more)

### Community 102 - "src/rooms/moderation.ts"
Cohesion: 0.12
Nodes (19): voteHint(), votesWord(), ActiveVote, activeVoteSchema, AUTOBAN_DAYS, AUTOBAN_KICKS, AUTOBAN_WINDOW_DAYS, KICK_MIN_VOTES (+11 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.11
Nodes (32): NewAd_job(), EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX (+24 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.04
Nodes (52): getFriendRequests(), getFriends(), getMentionable(), endOtherSessions(), getLoginHistory(), savePrivacy(), dateOnlySchema, Audience (+44 more)

### Community 107 - "ChatScreen.tsx"
Cohesion: 0.03
Nodes (107): EventsScreen(), styles, create(), FriendsScreen(), accept(), confirmRemove(), decline(), goTo() (+99 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.11
Nodes (27): createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles, describeRooms() (+19 more)

### Community 110 - "t"
Cohesion: 0.05
Nodes (65): openFile(), LoginScreen(), byCode(), submit(), styles, submit(), rules(), VoiceSettingsScreen() (+57 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.12
Nodes (26): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+18 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.07
Nodes (30): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+22 more)

### Community 114 - "forum-topic.tsx"
Cohesion: 0.04
Nodes (107): ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, ForumTopicScreen(), back(), remove() (+99 more)

### Community 115 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.06
Nodes (50): GENDERS, styles, BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll() (+42 more)

### Community 118 - "gifs/routes.ts"
Cohesion: 0.14
Nodes (11): GifCache, MemoryGifCache, PerAccountLimiter, GifProvider, GifsDeps, registerGifsRoutes(), cached(), guard() (+3 more)

### Community 119 - "PhoneSection.tsx"
Cohesion: 0.15
Nodes (21): Spec, contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput() (+13 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.10
Nodes (24): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+16 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.13
Nodes (17): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame, OrbitDot() (+9 more)

### Community 122 - "geo.ts"
Cohesion: 0.33
Nodes (11): isBlocked(), near(), Obstacle, walk(), closestOnSegment(), inPolygon(), groundHeight(), inZone() (+3 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/store.ts"
Cohesion: 0.16
Nodes (17): ads, base, listeners, subscribe(), author(), base, hoursAgo(), testAdsForFilters() (+9 more)

### Community 125 - "schema/forum.ts"
Cohesion: 0.12
Nodes (18): id(), time(), mediaFiles, profiles, eventAttendees, events, forumMessageAttachments, forumMessageLikes (+10 more)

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

### Community 134 - "StoryCamera.tsx"
Cohesion: 0.08
Nodes (28): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+20 more)

### Community 135 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 136 - "MediaScreen.tsx"
Cohesion: 0.13
Nodes (14): MediaRoute(), getConversation(), getMedia(), dm, domainOf(), MediaScreen(), loadMore(), styles (+6 more)

### Community 137 - "adDetail.ts"
Cohesion: 0.17
Nodes (17): adsCountText(), AdType, AdView, buildAdView(), filled(), label(), labels(), money() (+9 more)

### Community 138 - "schema/rooms.ts"
Cohesion: 0.12
Nodes (16): newPost(), newReportedPost(), personaLinks, adminAuditLog, postReports, posts, personas, roomParticipations (+8 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "uploadMedia"
Cohesion: 0.19
Nodes (14): addAssets(), pickFromGallery(), uploadAttachment(), uploadFile(), deliver(), retry(), uploadCropped(), done() (+6 more)

### Community 141 - "settingsContent.ts"
Cohesion: 0.10
Nodes (14): APP_RATE_URL, AUDIENCE_CHOICES, AudienceChoice, Doc, FAQ, HELP_TOPICS, HelpTopic, SOCIALS (+6 more)

### Community 142 - "types.ts"
Cohesion: 0.15
Nodes (12): campus, centroid(), signedArea(), Building, BuildingKind, CampusData, Flat, Green (+4 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "weekSchedule.ts"
Cohesion: 0.19
Nodes (10): now, DayGroup, dayLabel(), dayOptions, daysBetween(), formatClock(), groupSlotsByDay(), startOfDay() (+2 more)

### Community 146 - "core.ts"
Cohesion: 0.12
Nodes (15): ACCOUNT_CODE_PURPOSES, accountCodes, emailChangeCodes, friendships, loginEvents, notificationActors, notifications, notificationSettings (+7 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "AboutBody.tsx"
Cohesion: 0.21
Nodes (12): AboutBody(), share(), styles, APP_BUILD, APP_VERSION, appAbout(), appMadeFor(), appName() (+4 more)

### Community 149 - "usePersona.ts"
Cohesion: 0.20
Nodes (7): getPersona(), PersonaState, usePersona(), RoomPersonaResponse, roomPersonaResponseSchema, SetNicknameRequest, setNicknameRequestSchema

### Community 151 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 155 - "ProfileBody.tsx"
Cohesion: 0.20
Nodes (7): ProfileBodyProps, styles, Tab, TABS, styles, UnderlineTabs(), UnderlineTabsProps

### Community 156 - "Db"
Cohesion: 0.08
Nodes (23): attendEvent(), getEvents(), unattendEvent(), toggle(), CreateEventRequest, createEventRequestSchema, EVENT_AVATARS_MAX, EVENT_DESCRIPTION_MAX (+15 more)

### Community 159 - "app.ts"
Cohesion: 0.05
Nodes (56): AppDeps, buildApp(), errorBody(), authenticate(), touchLastSeen(), loadAuthors(), ProfileRef, idParam (+48 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 163 - "VoiceMic.tsx"
Cohesion: 0.28
Nodes (5): heartbeat(), Props, Ripple(), styles, VoiceMic()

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
Cohesion: 0.03
Nodes (98): AdScreen(), CHOICES, NewAdChooser(), styles, GROUPS, ScheduleScreen(), styles, ListSection() (+90 more)

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "Перевод интерфейса"
Cohesion: 0.50
Nodes (3): Перевод интерфейса, Проверка, Тексты

### Community 173 - "TabBar.tsx"
Cohesion: 0.07
Nodes (32): TabsLayout(), unstable_settings, TAB_BAR, TabBarSpaceProvider(), CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+24 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 176 - "StoryViewer"
Cohesion: 0.11
Nodes (15): createStory(), deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, StoryViewer() (+7 more)

### Community 177 - "friends-of.tsx"
Cohesion: 0.38
Nodes (5): FriendsOfScreen(), action(), add(), setFriendship(), getProfileFriends()

### Community 178 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 179 - "pages.tsx"
Cohesion: 0.25
Nodes (5): DocPage(), WhatsNewPage(), PageDef, PAGES, DOCS

### Community 181 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 191 - "devSessions.ts"
Cohesion: 0.10
Nodes (31): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), readTestSessions, Record, seedTestContent() (+23 more)

### Community 195 - "NotificationsScreen.tsx"
Cohesion: 0.11
Nodes (24): NotificationsRoute(), FeedScreen(), styles, FeedList(), useMessagesUnread(), getUnreadCount(), markNotificationsRead(), NotificationRow (+16 more)

### Community 203 - "useFeed.ts"
Cohesion: 0.13
Nodes (8): getFeed(), post, FeedPage, mergeFirstPage(), Feed, FeedState, useFeed(), Post

### Community 208 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 209 - "Перед запуском"
Cohesion: 0.50
Nodes (3): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Перед запуском

### Community 211 - "ChatComposer.tsx"
Cohesion: 0.10
Nodes (11): Draft, DraftAttachment, extensionMime, guessMime(), Props, SLOP, styles, MESSAGE_ATTACHMENTS_MAX (+3 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1822 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `FullCatalogHome.tsx`, `messages/messages.ts`, `FormParts.tsx`, `useColors`, `react`, `MediaScreen.tsx`, `adDetail.ts`, `call.tsx`, `dateFormat`, `uploadMedia`, `settingsContent.ts`, `t`, `StoryCamera.tsx`, `StoryEditor`, `weekSchedule.ts`, `StoryOverlayView.tsx`, `AboutBody.tsx`, `AccountPages.tsx`, `lib/api.ts`, `MessageBubble.tsx`, `ZoomPage`, `ProfileBody.tsx`, `i18n/index.ts`, `VoiceMic.tsx`, `react-native`, `features/rooms/moderation.ts`, `voice.web.ts`, `FilterSheet.tsx`, `StoryViewer`, `friends-of.tsx`, `eventsView.ts`, `pages.tsx`, `request`, `mocks/voice.ts`, `attachments.ts`, `ads.ts`, `StoryEditor.tsx`, `demoComments.ts`, `NotificationsScreen.tsx`, `JobForm.tsx`, `ma`, `ChatComposer.tsx`, `AvatarCropper.tsx`, `sort.ts`, `likes.ts`, `RentForm.tsx`, `PostReportCard.tsx`, `c`, `notifications.ts`, `rooms/api.ts`, `src/forum/forum.ts`, `src/rooms/moderation.ts`, `JobForm.tsx`, `TabBar.tsx`, `ChatScreen.tsx`, `VoiceMenu.tsx`, `AddressField.tsx`, `StoryCanvas.tsx`, `forum-topic.tsx`, `signup.tsx`, `PhoneSection.tsx`, `Emblem.tsx`?**
  _High betweenness centrality (0.209) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `posts/posts.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Why does `ha()` connect `ha` to `v`, `draco_wasm_wrapper.js`, `ma`, `draco_decoder.js`, `c`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._