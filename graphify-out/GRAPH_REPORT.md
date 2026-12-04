# Graph Report - Social_Network_KubSU  (2026-12-04)

## Corpus Check
- 676 files · ~593,984 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 5872 nodes · 19519 edges · 214 communities (166 shown, 48 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 615 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `28a477c7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BlockedBody.tsx
- client.ts
- FullCatalogHome.tsx
- dependencies
- messages/messages.ts
- FormParts.tsx
- Comments.tsx
- posts/api.ts
- useColors
- db/seed.ts
- rooms/api.ts
- messages/service.ts
- i18n.test.mjs
- src/index.ts
- t
- app.ts
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- moderation/service.ts
- posts/service.ts
- AccountPages.tsx
- request
- blocks/service.ts
- ApiError
- Документы: три личности и качество
- admin/service.ts
- devDependencies
- Настройки TypeScript
- Группа 30
- react-native
- Группа 32
- mobile/package.json
- stories/stories.ts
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
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- NotificationsScreen
- Группа 52
- VoiceHome.tsx
- profile/service.ts
- stories/service.ts
- live.ts
- Группа 57
- ads.ts
- catalog.tsx
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- ShareHost.tsx
- math
- build
- thread.ts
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
- ServiceForm.tsx
- ma
- terrain.ts
- AvatarCropper.tsx
- admin.ts
- resources.ts
- draco_decoder.js
- t
- PostReportCard.tsx
- Map3DScreen.tsx
- RentForm.tsx
- AdminScreen.tsx
- c
- notifications/format.test.ts
- build_campus.py
- W
- Scene.tsx
- BirthDatePicker.tsx
- StoryEditor.tsx
- forum/store.ts
- RoomReportCard.tsx
- JobForm.tsx
- cone
- map3d-osm.mjs
- notifications.ts
- ChatScreen.tsx
- build-addresses.py
- react
- FormKit.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- forum-topic.tsx
- request
- createRedisBus
- signup.tsx
- BirthPicker.tsx
- prefs.ts
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/store.ts
- weekSchedule.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- @electric-sql/pglite
- @types/node@^22.0.0
- StoryCamera.tsx
- profileCache.ts
- persona/service.ts
- MediaScreen.tsx
- StoryEditor
- friends/testData.ts
- PhoneSection.tsx
- settingsContent.ts
- types.ts
- 3D-карта: какие фото нужны
- stairs
- ParticipantActions.tsx
- StoryOverlayView.tsx
- korp_l
- AboutBody.tsx
- sort.ts
- MessageIcons.tsx
- search.ts
- callRuntimeCallbacks
- SessionContextValue
- BottomSheet
- VoiceMic.tsx
- Db
- Props
- Shared
- core/routes.ts
- design-screen.md
- createLatestSaver
- Props
- BanControl.tsx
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
- AdItem.tsx
- verification.ts
- ChatListScreen.tsx
- pages.tsx
- createLiveKitGateway
- scripts
- SessionProvider
- PostWithCommentsProps
- useSignedIn
- Options
- EventCover.ts
- Props
- zoneProps
- sortAds
- RoomControlsProps
- devSessions.ts
- Scroller
- QuickAction
- Props
- LikedScreen.tsx
- CommentListProps
- PostCardProps
- Props
- Props
- LatestSaver
- scheduleExample.ts
- CircleProps
- useFeed.ts
- relativeTime.test.ts
- Props
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- Перед запуском
- ProfileFormProps
- Props
- Props
- Props

## God Nodes (most connected - your core abstractions)
1. `t()` - 574 edges
2. `useColors()` - 395 edges
3. `ha()` - 234 edges
4. `react-native` - 198 edges
5. `react` - 190 edges
6. `useSignedIn()` - 164 edges
7. `type` - 145 edges
8. `ja()` - 144 edges
9. `request()` - 133 edges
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

## Communities (214 total, 48 thin omitted)

### Community 0 - "BlockedBody.tsx"
Cohesion: 0.22
Nodes (13): cache, dateFormat(), DateFormatter, formatNumber(), language(), OWN_MONTHS, withOwnMonths(), formatToParts() (+5 more)

### Community 1 - "client.ts"
Cohesion: 0.03
Nodes (75): DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, ScheduleConfig, VapidConfig, VoiceConfig, deliver(), Payload (+67 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.12
Nodes (25): AskGlyph(), BriefcaseGlyph(), ChatGlyph(), HomeGlyph(), SellGlyph(), TagGlyph(), TicketGlyph(), ToolsGlyph() (+17 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/messages.ts"
Cohesion: 0.06
Nodes (40): API_URL, UPLOAD_TIMEOUT_MS, attachmentRef, CANNOT_WRITE_REASONS, cannotWriteReasonSchema, ClientEvent, CONVERSATIONS_PAGE_SIZE, conversationSchema (+32 more)

### Community 5 - "FormParts.tsx"
Cohesion: 0.06
Nodes (57): NewAd_job(), NewAd_sell(), NewAd_service(), NewTopicScreen(), Group, styles, FIELD_HEIGHT, FloatingField() (+49 more)

### Community 6 - "Comments.tsx"
Cohesion: 0.04
Nodes (79): AdCard(), styles, adsCountText(), sinceText(), AdPhoto(), ActionButton(), AmenityGrid(), Badges() (+71 more)

### Community 7 - "posts/api.ts"
Cohesion: 0.05
Nodes (47): deleteComment(), deletePost(), getComments(), getPost(), getProfilePosts(), likePost(), reportComment(), reportPost() (+39 more)

### Community 8 - "useColors"
Cohesion: 0.07
Nodes (66): run(), GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles, ThemeBody(), TITLES, getBlocked() (+58 more)

### Community 9 - "db/seed.ts"
Cohesion: 0.16
Nodes (8): DEV_PEOPLE, DiskMediaStorage, MediaStorage, MemoryMediaStorage, config, nonEmpty, Rows, tables

### Community 10 - "rooms/api.ts"
Cohesion: 0.13
Nodes (16): getPersona(), getRoomState(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins(), setNickname(), setPersonalMute() (+8 more)

### Community 11 - "messages/service.ts"
Cohesion: 0.03
Nodes (88): BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket(), Deps, idParam, registerMessagesRoutes() (+80 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "src/index.ts"
Cohesion: 0.03
Nodes (114): newPost(), newReportedPost(), sourceFiles(), serverDir, loadConfig(), purgeExpiredMailChanges(), STUDENT, findAbandonedGuestIds() (+106 more)

### Community 14 - "t"
Cohesion: 0.04
Nodes (84): ProfileEditScreen(), ProfileSetupScreen(), MyProfileScreen(), styles, RoleIcon(), styles, COURSES, EditProfile() (+76 more)

### Community 15 - "app.ts"
Cohesion: 0.05
Nodes (52): AppDeps, buildApp(), errorBody(), authenticate(), ErrorText, FILE_TOO_LARGE, FILE_TYPE, INTERNAL (+44 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.23
Nodes (17): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), enable() (+9 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.09
Nodes (37): CHROME_DIM, CHROME_ICON, ChromeButton(), chromeText, styles, clamp01(), ColorRow(), HueSlider() (+29 more)

### Community 20 - "moderation/service.ts"
Cohesion: 0.11
Nodes (30): voteHint(), votesWord(), roomPersonalMutes, applyPassedVote(), castBallot(), countBallots(), expireDueVotes(), loadOpenRoom() (+22 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.04
Nodes (79): isBlockedEitherWay(), notBlockedWith(), userNotFound(), idParam, registerFriendsRoutes(), accountOf(), me(), allows() (+71 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.11
Nodes (33): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+25 more)

### Community 23 - "request"
Cohesion: 0.08
Nodes (35): ApiError, authGuest(), checkUsername(), fetchHealth(), getProfileById(), getPushConfig(), logout(), networkError() (+27 more)

### Community 24 - "blocks/service.ts"
Cohesion: 0.06
Nodes (33): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+25 more)

### Community 25 - "ApiError"
Cohesion: 0.06
Nodes (70): Config, deleteAccount(), changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup() (+62 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.06
Nodes (53): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+45 more)

### Community 28 - "devDependencies"
Cohesion: 0.12
Nodes (15): devDependencies, drizzle-kit@^0.31.11, tsx@^4.0.0, @types/pg@^8.23.1, @types/web-push@^3.6.4, @types/ws@^8.18.2, typescript@~6.0.3, vitest@^4.0.0 (+7 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "react-native"
Cohesion: 0.05
Nodes (60): SettingsScreen(), styles, SectionIcon(), styles, line(), MoonGlyph(), styles, SunGlyph() (+52 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (73): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+65 more)

### Community 34 - "stories/stories.ts"
Cohesion: 0.05
Nodes (44): createStory(), deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, done() (+36 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.10
Nodes (49): blockSidesOf(), hasBlocked(), notBlockedBy(), unlessBlocked(), notifySafely(), removeNotificationsFor(), loadAuthors(), idParam (+41 more)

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
Cohesion: 0.16
Nodes (20): castBallot(), clockOptions, dayOptions, formatBlockedUntil(), isInFuture(), kickButtonTitle(), kickFor(), minutesLeft() (+12 more)

### Community 46 - "Группа 46"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (63): typeOfAd(), AdFilters, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES (+55 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (33): listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, ALWAYS_ON_NOTIFICATION_TYPES, badRequest() (+25 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.15
Nodes (19): EventCard(), styles, coverUri(), share(), coverSeed(), EVENT_CATEGORY_LABEL, EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL (+11 more)

### Community 51 - "NotificationsScreen"
Cohesion: 0.18
Nodes (13): NotificationsRoute(), getNotifications(), getUnreadCount(), markNotificationsRead(), useUnreadSync(), NotificationsScreen(), readAll(), useNotifications() (+5 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.11
Nodes (30): VoiceScreen(), NickEditor(), styles, useNow(), buzz(), styles, VoiceHome(), join() (+22 more)

### Community 54 - "profile/service.ts"
Cohesion: 0.08
Nodes (42): AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), UNAUTHORIZED, unauthorized() (+34 more)

### Community 55 - "stories/service.ts"
Cohesion: 0.18
Nodes (27): blockedIdsOf(), friendIdsOf(), deleteMedia(), deletePost(), idParam, registerStoriesRoutes(), canSee(), createStory() (+19 more)

### Community 56 - "live.ts"
Cohesion: 0.11
Nodes (23): getUnread(), openConversation(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener (+15 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.07
Nodes (45): SectionScreen(), AdForm(), pickPhotos(), publish(), styles, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX (+37 more)

### Community 59 - "catalog.tsx"
Cohesion: 0.14
Nodes (19): CatalogScreen(), styles, EventRow(), styles, EVENT_FILTERS, EventFilter, EVENTS, filterEvents() (+11 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.06
Nodes (40): searchTestGifs(), splitColumns(), TEST_GIFS, test(), fetchGifs(), GIPHY_KEY, GiphyImage, GiphyItem (+32 more)

### Community 65 - "ShareHost.tsx"
Cohesion: 0.13
Nodes (23): loadMore(), sendMessage(), fromConversation(), Person, SendState, ShareHost(), close(), pick() (+15 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "thread.ts"
Cohesion: 0.15
Nodes (14): buildChat(), dayLabel(), dayStart(), sameDay(), askDelete(), buildThread(), together(), ChatMessage (+6 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "ServiceForm.tsx"
Cohesion: 0.18
Nodes (22): asksAudience(), emptyServiceDraft(), EXPERIENCES, formatServicePrice(), isServiceReady(), isServiceTouched(), Named, onlyOnline() (+14 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "admin.ts"
Cohesion: 0.10
Nodes (23): dismissPostReport(), removeReportedRecord(), act(), ADMIN_ACCOUNT_BAN_MAX_DAYS, ADMIN_ACTION_LABEL, ADMIN_ACTIONS, ADMIN_PAGE_SIZE, ADMIN_ROOMS_BAN_MAX_DAYS (+15 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "t"
Cohesion: 0.04
Nodes (66): CommentsDemoScreen(), styles, ComposeScreen(), cancel(), close(), publish(), takePhoto(), FriendsScreen() (+58 more)

### Community 90 - "PostReportCard.tsx"
Cohesion: 0.19
Nodes (17): banAccount(), unbanAccount(), ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, dayOptions(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+9 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.07
Nodes (55): NewAd_rent(), AdType, AdView, buildAdView(), filled(), label(), labels(), money() (+47 more)

### Community 93 - "AdminScreen.tsx"
Cohesion: 0.14
Nodes (17): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+9 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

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

### Community 99 - "BirthDatePicker.tsx"
Cohesion: 0.13
Nodes (16): BirthDatePicker(), change(), fix(), dateOf(), Props, styles, Wheel(), onScroll() (+8 more)

### Community 100 - "StoryEditor.tsx"
Cohesion: 0.11
Nodes (21): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Brush, BRUSH_LABEL, BRUSHES, Props, styles, Glyph() (+13 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.07
Nodes (33): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), getForumTopics(), setForumBest(), setForumMessageLike() (+25 more)

### Community 102 - "RoomReportCard.tsx"
Cohesion: 0.15
Nodes (14): banFromRooms(), closeRoomReport(), liftRoomsBan(), author, postReport, roomReport, blockedUntilText(), roomReporterLabel() (+6 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.13
Nodes (28): cardPrice(), EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX (+20 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "notifications.ts"
Cohesion: 0.09
Nodes (27): getNotificationSettings(), saveNotificationSettings(), expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, NOTIFICATION_TYPES (+19 more)

### Community 107 - "ChatScreen.tsx"
Cohesion: 0.07
Nodes (41): addAssets(), pickFromGallery(), ChatRoute(), deleteMessage(), editMessage(), getMessages(), markRead(), page() (+33 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "react"
Cohesion: 0.07
Nodes (45): JoinState, Room(), RoomFrame(), RoomNote(), RoomScreen(), styles, Unsupported(), AfterRoom() (+37 more)

### Community 110 - "FormKit.tsx"
Cohesion: 0.12
Nodes (22): LoginScreen(), submit(), styles, SignupScreen(), chain(), AuthFormScreen(), BirthDateField(), CalendarGlyph() (+14 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.14
Nodes (23): styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet (+15 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.08
Nodes (22): expo-haptics@~58.0.8, react-native-gesture-handler@~3.3.0, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium() (+14 more)

### Community 114 - "forum-topic.tsx"
Cohesion: 0.04
Nodes (116): ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, ForumTopicScreen(), back(), remove() (+108 more)

### Community 115 - "request"
Cohesion: 0.12
Nodes (19): getFriendRequests(), getFriends(), getMentionable(), endOtherSessions(), getLoginHistory(), savePrivacy(), rateLimitText(), request() (+11 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.12
Nodes (24): GENDERS, submit(), styles, parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), displayNameOf() (+16 more)

### Community 118 - "BirthPicker.tsx"
Cohesion: 0.21
Nodes (11): ageOn(), DateParts, formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today (+3 more)

### Community 119 - "prefs.ts"
Cohesion: 0.36
Nodes (9): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe() (+1 more)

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
Nodes (15): ads, now, Ad, ads, base, listeners, subscribe(), useAd() (+7 more)

### Community 125 - "weekSchedule.ts"
Cohesion: 0.19
Nodes (10): now, DayGroup, dayLabel(), dayOptions, daysBetween(), formatClock(), groupSlotsByDay(), startOfDay() (+2 more)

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
Nodes (28): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+20 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.18
Nodes (12): fromIsoDate(), toIsoDate(), DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit() (+4 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.22
Nodes (16): isUniqueViolation(), changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname() (+8 more)

### Community 137 - "MediaScreen.tsx"
Cohesion: 0.09
Nodes (24): MediaRoute(), dist(), PhotoViewer(), ZoomPage(), settle(), tap(), downloadFile(), getConversation() (+16 more)

### Community 138 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "PhoneSection.tsx"
Cohesion: 0.27
Nodes (12): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+4 more)

### Community 141 - "settingsContent.ts"
Cohesion: 0.09
Nodes (16): APP_BUILD, APP_RATE_URL, APP_VERSION, AUDIENCE_CHOICES, AudienceChoice, Doc, FAQ, HELP_TOPICS (+8 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "ParticipantActions.tsx"
Cohesion: 0.17
Nodes (11): voteBusyHint(), Mode, ParticipantActions(), confirmVote(), run(), sendReport(), toggleMute(), Props (+3 more)

### Community 146 - "StoryOverlayView.tsx"
Cohesion: 0.16
Nodes (14): DEFAULT_PHOTO, FONT_STYLE, mono, OverlayCanvas(), PhotoBackdrop(), Placed(), script, serif (+6 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "AboutBody.tsx"
Cohesion: 0.23
Nodes (12): AboutBody(), share(), SocialsPage(), styles, openLink(), appAbout(), appMadeFor(), appName() (+4 more)

### Community 149 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 150 - "MessageIcons.tsx"
Cohesion: 0.30
Nodes (10): ChecksIcon(), CopyIcon(), FileIcon(), ForwardIcon(), line(), MuteIcon(), NewMessageIcon(), PictureIcon() (+2 more)

### Community 151 - "search.ts"
Cohesion: 0.20
Nodes (10): normalizeSearch(), parsePeopleQuery(), PEOPLE_SEARCH_MAX, PEOPLE_SEARCH_MIN, PEOPLE_SEARCH_PAGE_SIZE, PeopleQuery, PeopleSearchPage, peopleSearchPageSchema (+2 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "BottomSheet"
Cohesion: 0.33
Nodes (9): CategorySheet(), back(), choose(), go(), DistrictSheet(), BottomSheet(), animateOut(), dismiss() (+1 more)

### Community 155 - "VoiceMic.tsx"
Cohesion: 0.27
Nodes (6): MicIcon(), heartbeat(), Props, Ripple(), styles, VoiceMic()

### Community 156 - "Db"
Cohesion: 0.10
Nodes (23): attendEvent(), getEvents(), unattendEvent(), toggle(), CreateEventRequest, EVENT_AVATARS_MAX, EVENT_CATEGORIES, EVENT_DESCRIPTION_MAX (+15 more)

### Community 159 - "core/routes.ts"
Cohesion: 0.03
Nodes (94): ConsoleMailer, Mailer, CoreDeps, idParam, CapturingMailer, AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest (+86 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 161 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 163 - "BanControl.tsx"
Cohesion: 0.28
Nodes (5): BanControl(), Props, Segmented(), SegmentedProps, styles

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
Nodes (92): Picked, styles, listHeader(), styles, styles, CategoryTile(), styles, Pt (+84 more)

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
Nodes (30): TabsLayout(), unstable_settings, TAB_BAR, TabBarSpaceProvider(), CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+22 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "AdItem.tsx"
Cohesion: 0.25
Nodes (7): AdRow(), AdRowProps, styles, formatAdPrice(), formatPrice(), KIND_LABEL, SECTION_LABEL

### Community 176 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 177 - "ChatListScreen.tsx"
Cohesion: 0.11
Nodes (28): MessagesScreen(), note(), clearHistory(), getConversations(), setMuted(), ChatListScreen(), confirmDelete(), loadMore() (+20 more)

### Community 178 - "pages.tsx"
Cohesion: 0.25
Nodes (5): DocPage(), WhatsNewPage(), PageDef, PAGES, DOCS

### Community 180 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 181 - "SessionProvider"
Cohesion: 0.47
Nodes (5): getMyProfile(), SessionProvider(), clearToken(), loadToken(), saveToken()

### Community 183 - "useSignedIn"
Cohesion: 0.03
Nodes (152): AdScreen(), CHOICES, NewAdChooser(), styles, EventsScreen(), styles, GROUPS, ScheduleScreen() (+144 more)

### Community 185 - "EventCover.ts"
Cohesion: 0.46
Nodes (7): cache, chunk(), crc32(), crcTable, testPhoto(), u32(), zlibStored()

### Community 189 - "sortAds"
Cohesion: 0.67
Nodes (3): sortAds(), byDate(), byPrice()

### Community 191 - "devSessions.ts"
Cohesion: 0.11
Nodes (29): expo-secure-store@~58.0.3, byCode(), devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record (+21 more)

### Community 195 - "LikedScreen.tsx"
Cohesion: 0.11
Nodes (20): getMyLike(), getMyLikes(), keyOf(), useLikes(), drop(), more(), likedContext(), likedHref() (+12 more)

### Community 201 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 203 - "useFeed.ts"
Cohesion: 0.13
Nodes (8): getFeed(), post, FeedPage, mergeFirstPage(), Feed, FeedState, useFeed(), Post

### Community 209 - "Перед запуском"
Cohesion: 0.20
Nodes (9): Автопроверка на GitHub перед слиянием, Выключить всё «для разработки», Живые события личных сообщений — задать `REDIS_URL`, Индексы в базе для профиля и постов — сделано, Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Ограничить загрузку фото, Перед запуском (+1 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1831 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `BlockedBody.tsx`, `FullCatalogHome.tsx`, `messages/messages.ts`, `FormParts.tsx`, `Comments.tsx`, `StoryCamera.tsx`, `useColors`, `MediaScreen.tsx`, `StoryEditor`, `PhoneSection.tsx`, `settingsContent.ts`, `t`, `lib/push.ts`, `ParticipantActions.tsx`, `StoryOverlayView.tsx`, `StoryOverlayView.tsx`, `moderation/service.ts`, `sort.ts`, `AboutBody.tsx`, `AccountPages.tsx`, `request`, `BottomSheet`, `VoiceMic.tsx`, `react-native`, `stories/stories.ts`, `BanControl.tsx`, `react-native`, `features/rooms/moderation.ts`, `Группа 46`, `FilterSheet.tsx`, `AdItem.tsx`, `ChatListScreen.tsx`, `eventsView.ts`, `NotificationsScreen`, `pages.tsx`, `VoiceHome.tsx`, `TabBar.tsx`, `useSignedIn`, `ads.ts`, `catalog.tsx`, `demoComments.ts`, `devSessions.ts`, `ShareHost.tsx`, `LikedScreen.tsx`, `thread.ts`, `ServiceForm.tsx`, `ma`, `AvatarCropper.tsx`, `PostReportCard.tsx`, `RentForm.tsx`, `AdminScreen.tsx`, `c`, `notifications/format.test.ts`, `BirthDatePicker.tsx`, `StoryEditor.tsx`, `forum/store.ts`, `RoomReportCard.tsx`, `JobForm.tsx`, `ChatScreen.tsx`, `react`, `FormKit.tsx`, `AddressField.tsx`, `forum-topic.tsx`, `request`, `signup.tsx`, `BirthPicker.tsx`, `Emblem.tsx`, `weekSchedule.ts`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `client.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.031484257871064465 - nodes in this community are weakly interconnected._
- **Why does `useColors()` connect `useColors` to `FullCatalogHome.tsx`, `FormParts.tsx`, `Comments.tsx`, `MediaScreen.tsx`, `PhoneSection.tsx`, `t`, `ParticipantActions.tsx`, `AboutBody.tsx`, `AccountPages.tsx`, `BottomSheet`, `VoiceMic.tsx`, `react-native`, `BanControl.tsx`, `react-native`, `features/rooms/moderation.ts`, `TabBar.tsx`, `AdItem.tsx`, `FilterSheet.tsx`, `ChatListScreen.tsx`, `pages.tsx`, `NotificationsScreen`, `VoiceHome.tsx`, `useSignedIn`, `ads.ts`, `catalog.tsx`, `ShareHost.tsx`, `t`, `PostReportCard.tsx`, `Map3DScreen.tsx`, `RentForm.tsx`, `AdminScreen.tsx`, `BirthDatePicker.tsx`, `RoomReportCard.tsx`, `ChatScreen.tsx`, `react`, `FormKit.tsx`, `AddressField.tsx`, `forum-topic.tsx`, `signup.tsx`, `BirthPicker.tsx`, `MapChrome.tsx`, `Emblem.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._