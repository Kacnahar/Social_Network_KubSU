# Graph Report - Social_Network_KubSU  (2026-12-09)

## Corpus Check
- 755 files · ~780,319 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6860 nodes · 22567 edges · 236 communities (182 shown, 54 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 649 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `c326e9e0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dateFormat
- moderation/service.ts
- forum-topic.tsx
- dependencies
- chat.ts
- messages/messages.ts
- features/forum/forum.ts
- Comments.tsx
- gifs/routes.ts
- eventsView.ts
- posts/service.ts
- admin.ts
- modules/ads/service.ts
- ref_vitest
- FormParts.tsx
- posts/service.ts
- ServiceForm.tsx
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- showToast
- useColors
- forum/service.ts
- uploadMedia
- core/routes.ts
- forgot-password.tsx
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
- src/ads/ads.ts
- Группа 37
- Группа 38
- Группа 39
- Группа 40
- Группа 41
- ha
- Группа 43
- Группа 44
- AccountPages.tsx
- voice.web.ts
- FilterSheet.tsx
- Группа 48
- persona/service.ts
- request
- call.tsx
- Группа 52
- rooms/routes.ts
- attachments.ts
- icons.tsx
- notifications/service.ts
- Группа 57
- ads.ts
- editAd.ts
- @app/shared@workspace:*
- Группа 61
- RoomControlsProps
- Группа 63
- Группа 64
- profileCache.ts
- math
- build
- lib/api.ts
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
- adDetail.ts
- ma
- terrain.ts
- AvatarCropper.tsx
- messages/service.ts
- resources.ts
- draco_decoder.js
- sort.ts
- FriendsScreen
- gestures.ts
- SellForm.tsx
- mocks/voice.ts
- c
- NotificationsScreen.tsx
- build_campus.py
- W
- Scene.tsx
- gifsru.ts
- useComments
- forum/store.ts
- filters.ts
- messages/routes.ts
- cone
- map3d-osm.mjs
- profile.ts
- messages/live.ts
- build-addresses.py
- features/events/events.ts
- StoryCamera
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- features/rooms/moderation.ts
- sendMessage
- createRedisBus
- signupForm.ts
- drizzle-orm
- events/api.ts
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/api.ts
- Проверка приложения и бэкенда — 2026-12-07
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- Map3DScreen.tsx
- A
- ProfileView.tsx
- src/index.ts
- useReduceMotion
- StoryEditor
- stories/api.ts
- rent.ts
- FullCatalogHome.tsx
- friends/testData.ts
- stories/stories.ts
- PrivacyBody.tsx
- ParticipantActions.tsx
- 3D-карта: какие фото нужны
- stairs
- devDependencies
- realtime.ts
- korp_l
- Props
- demoEvents.ts
- notifications/format.test.ts
- Greeting.tsx
- callRuntimeCallbacks
- SessionContextValue
- JobForm.tsx
- commentThreads.ts
- src/events/events.ts
- Props
- Shared
- events/service.ts
- design-screen.md
- PostWithCommentsProps
- StoryOverlayView.tsx
- chat.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- inPolygon
- useLikes
- Английский: словарь терминов
- Армянский: словарь терминов
- scripts
- theme.ts
- design-fixer-small.md
- Options
- StoryTextComposer.tsx
- useSignedIn
- i18n.test.mjs
- messages/api.ts
- VoiceMenu.tsx
- ads/store.ts
- Props
- chatSearch.ts
- StoryControls.tsx
- birth.ts
- Props
- QuickAction
- shared/src/core/errors.ts
- StoryIcons.tsx
- devSessions.ts
- Props
- weekSchedule.ts
- CircleProps
- nicknameStore.ts
- BirthDatePicker
- CodeFieldProps
- ConfirmDialogProps
- verification.ts
- core/gifs.ts
- Props
- storyBackgrounds.ts
- ItemProps
- createLatestSaver
- Feed
- ZoomPage
- drizzle-kit
- Props
- Перед запуском
- pg
- Props
- Props
- EditProfile.tsx
- scheduleExample.ts
- Props
- Props
- Props
- zoneProps
- Props
- gif/gifs.ts
- Props
- Scroller
- CommentListProps
- PostCardProps
- lib/push.ts
- demoComments.ts
- Перевод интерфейса
- PressableAction
- createLiveKitGateway
- Props
- Props
- LatestSaver
- Props
- commentGifs.ts
- ProfileForm.tsx

## God Nodes (most connected - your core abstractions)
1. `t()` - 626 edges
2. `useColors()` - 421 edges
3. `ha()` - 234 edges
4. `react-native` - 210 edges
5. `react` - 202 edges
6. `useSignedIn()` - 188 edges
7. `request()` - 165 edges
8. `type` - 150 edges
9. `ja()` - 144 edges
10. `ApiError` - 141 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Лимиты запросов — перенести в Redis` --references--> `hitLimit()`  [INFERRED]
  docs/PRE_LAUNCH.md → apps/server/src/core/limits.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts
- `Как работать` --references--> `findProfileId()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/core/profile/service.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (236 total, 54 thin omitted)

### Community 0 - "dateFormat"
Cohesion: 0.12
Nodes (23): AdStatsData, AdStatsDay, AdStatsTotals, PERIODS, StatsPeriod, styles, Total(), BarChart() (+15 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.08
Nodes (31): voteHint(), votesWord(), applyPassedVote(), castBallot(), countBallots(), expireDueVotes(), getRoomState(), loadOpenRoom() (+23 more)

### Community 2 - "forum-topic.tsx"
Cohesion: 0.04
Nodes (69): ForumTopicScreen(), back(), remove(), styles, PhotoViewer(), BubbleAttachments(), DraftStrip(), FileBadge() (+61 more)

### Community 3 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, drizzle-orm@^0.45.4, @electric-sql/pglite@^0.5.17, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, @fastify/websocket@^11.3.8 (+10 more)

### Community 4 - "chat.ts"
Cohesion: 0.19
Nodes (10): askDelete(), buildThread(), together(), listTime(), messageKey(), sameDay(), SERIES_MINUTES, NOW (+2 more)

### Community 5 - "messages/messages.ts"
Cohesion: 0.03
Nodes (73): attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent, clientEventSchema, Conversation, CONVERSATIONS_PAGE_SIZE (+65 more)

### Community 6 - "features/forum/forum.ts"
Cohesion: 0.08
Nodes (31): react(), DEFAULT_LIFETIME, FORUM_CATEGORIES, ForumCategory, ForumRole, hasNew(), heat(), LIFETIME_OPTIONS (+23 more)

### Community 7 - "Comments.tsx"
Cohesion: 0.05
Nodes (52): CommentsDemoScreen(), styles, blocked, emit(), listeners, markBlocked(), subscribe(), useBlockedIds() (+44 more)

### Community 8 - "gifs/routes.ts"
Cohesion: 0.11
Nodes (13): GifCache, MemoryGifCache, PerAccountLimiter, GifProvider, GifsDeps, registerGifsRoutes(), cached(), guard() (+5 more)

### Community 9 - "eventsView.ts"
Cohesion: 0.08
Nodes (34): cache, chunk(), crc32(), crcTable, testPhoto(), testPhotos(), u32(), zlibStored() (+26 more)

### Community 10 - "posts/service.ts"
Cohesion: 0.06
Nodes (82): block(), BlockCleanup, canMessage(), cleanups, cursorSchema, eitherWay(), isBlockedEitherWay(), lockPair() (+74 more)

### Community 11 - "admin.ts"
Cohesion: 0.06
Nodes (39): ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), logSubline(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+31 more)

### Community 12 - "modules/ads/service.ts"
Cohesion: 0.07
Nodes (46): idParam, listQuerySchema, pageQuerySchema, registerAdsRoutes(), accountOf(), statsQuerySchema, acceptsStrangers(), AD_LIST_LIMIT_MAX (+38 more)

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (128): now, sourceFiles(), serverDir, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, loadConfig(), ScheduleConfig (+120 more)

### Community 14 - "FormParts.tsx"
Cohesion: 0.06
Nodes (50): EventsScreen(), styles, ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, ListSection() (+42 more)

### Community 15 - "posts/service.ts"
Cohesion: 0.03
Nodes (63): getFeed(), post, FeedPage, mergeFirstPage(), commentsLiveUrl(), FINAL_CLOSE_CODES, parseLiveEvent(), useCommentEvents() (+55 more)

### Community 16 - "ServiceForm.tsx"
Cohesion: 0.19
Nodes (21): asksAudience(), emptyServiceDraft(), EXPERIENCES, formatServicePrice(), isServiceReady(), isServiceTouched(), Named, onlyOnline() (+13 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "showToast"
Cohesion: 0.03
Nodes (107): ChatRoute(), MessagesScreen(), MediaRoute(), searchable(), SearchScreen(), loadMore(), note(), State (+99 more)

### Community 20 - "useColors"
Cohesion: 0.06
Nodes (51): AdScreen(), Step(), VoiceFriendsScreen(), adsCountText(), sinceText(), ActionButton(), AmenityGrid(), Badges() (+43 more)

### Community 21 - "forum/service.ts"
Cohesion: 0.04
Nodes (104): createForumTopic(), getForumTopics(), UPLOAD_TIMEOUT_MS, blockSidesOf(), hasBlocked(), notBlockedBy(), ApiError, validationError() (+96 more)

### Community 22 - "uploadMedia"
Cohesion: 0.13
Nodes (18): addAssets(), pickFromGallery(), photoIdsFor(), uploadFile(), deliver(), retry(), AvatarPhoto, Options (+10 more)

### Community 23 - "core/routes.ts"
Cohesion: 0.02
Nodes (111): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), decodeCursor(), listBlocked() (+103 more)

### Community 24 - "forgot-password.tsx"
Cohesion: 0.14
Nodes (14): ForgotPasswordScreen(), message(), save(), sendCode(), styles, LoginScreen(), byCode(), submit() (+6 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.05
Nodes (74): Config, changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), countResetAttempt(), finishPasswordReset() (+66 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.06
Nodes (54): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+46 more)

### Community 28 - "devDependencies"
Cohesion: 0.14
Nodes (19): devDependencies, tsx@^4.0.0, @types/node@^22.0.0, @types/pg@^8.23.1, @types/web-push@^3.6.4, @types/ws@^8.18.2, typescript@~6.0.3, vitest@^4.0.0 (+11 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "i18n/index.ts"
Cohesion: 0.06
Nodes (47): SettingsScreen(), styles, styles, WelcomeScreen(), enterAsGuest(), line(), MoonGlyph(), styles (+39 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (68): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+60 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.05
Nodes (54): purgeExpiredMailChanges(), purgeOldResetAttempts(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications() (+46 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "src/ads/ads.ts"
Cohesion: 0.06
Nodes (29): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_PHOTOS_LIMIT, AD_PRICE_LIMIT (+21 more)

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
Cohesion: 0.12
Nodes (15): engines, node, name, packageManager, private, scripts, check, db:seed (+7 more)

### Community 45 - "AccountPages.tsx"
Cohesion: 0.13
Nodes (33): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+25 more)

### Community 46 - "voice.web.ts"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (60): asksAudienceIn(), countActive(), emptyFilters(), FILTER_CATEGORIES, FilterCategory, filterCategoryOf(), FilterGroup, groupKey() (+52 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "persona/service.ts"
Cohesion: 0.13
Nodes (19): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+11 more)

### Community 50 - "request"
Cohesion: 0.06
Nodes (44): banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports(), listRoomReports() (+36 more)

### Community 51 - "call.tsx"
Cohesion: 0.11
Nodes (24): JoinState, Room(), RoomFrame(), RoomNote(), RoomScreen(), styles, Unsupported(), getPersona() (+16 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "rooms/routes.ts"
Cohesion: 0.05
Nodes (50): AccountStanding, dateFormat, deleteAccount(), forbidden(), getAccountStanding(), isBanned(), requireCapability(), requireNotBanned() (+42 more)

### Community 54 - "attachments.ts"
Cohesion: 0.12
Nodes (22): uploadForumFile(), attachmentId(), ATTACHMENTS_MAX, EXT, FILE_KIND_LABEL, FILE_MAX_BYTES, FILE_TYPES, fileAttachment() (+14 more)

### Community 55 - "icons.tsx"
Cohesion: 0.06
Nodes (46): ComposeScreen(), takePhoto(), Picked, styles, AdPhoto(), SectionIcon(), styles, formatPrice() (+38 more)

### Community 56 - "notifications/service.ts"
Cohesion: 0.04
Nodes (67): getNotifications(), getNotificationSettings(), saveNotificationSettings(), more(), listQuery, noProfile(), registerNotificationsRoutes(), myProfile() (+59 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.05
Nodes (49): SectionScreen(), AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS, AD_PHOTOS_MAX, AD_PRICE_MAX, AD_SECTIONS (+41 more)

### Community 59 - "editAd.ts"
Cohesion: 0.15
Nodes (22): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+14 more)

### Community 60 - "@app/shared@workspace:*"
Cohesion: 0.33
Nodes (4): @app/shared@workspace:*, zod@^4.0.0, @app/shared, zod

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 65 - "profileCache.ts"
Cohesion: 0.14
Nodes (19): DateParts, submit(), fromIsoDate(), toIsoDate(), rememberProfile(), DEFAULT_EXTRAS, parseBirth(), parseExtras() (+11 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "lib/api.ts"
Cohesion: 0.07
Nodes (33): authGuest(), fetchHealth(), getProfileById(), getPushConfig(), logout(), networkError(), rateLimitText(), RequestOptions (+25 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "adDetail.ts"
Cohesion: 0.14
Nodes (19): AdType, AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+11 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.08
Nodes (48): obstacleOf(), boxOf(), pointsOf(), bounds, square, indoor, pitches, ModelPlace (+40 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.12
Nodes (34): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+26 more)

### Community 86 - "messages/service.ts"
Cohesion: 0.05
Nodes (27): nameForType(), TYPE_EXTENSIONS, ConversationRow, cursorSchema, emitPresence(), fileLimit, getConversation(), lastVisibleId() (+19 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.20
Nodes (7): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE

### Community 90 - "FriendsScreen"
Cohesion: 0.10
Nodes (16): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), listHeader(), tabLabel(), FriendsOfScreen() (+8 more)

### Community 91 - "gestures.ts"
Cohesion: 0.23
Nodes (11): clamp(), createGestures(), handle(), Finger, GestureEvents, Touch, clampOrbit(), ORBIT_LIMITS (+3 more)

### Community 92 - "SellForm.tsx"
Cohesion: 0.08
Nodes (41): NewAd_sell(), NewAd_service(), NewTopicScreen(), CategorySheet(), back(), choose(), go(), CheckLine() (+33 more)

### Community 93 - "mocks/voice.ts"
Cohesion: 0.09
Nodes (26): VoiceScreen(), buzz(), StudentVoice(), join(), onMic(), saveAndJoin(), VoiceHome(), VoiceView() (+18 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "NotificationsScreen.tsx"
Cohesion: 0.10
Nodes (29): NotificationsRoute(), FeedScreen(), styles, useMessagesUnread(), PlaneIcon(), getUnreadCount(), markNotificationsRead(), NotificationRow (+21 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (32): BODY_RADIUS, Controls, EYE_HEIGHT, FOV, MapMode, WALK_SPEED, friction(), Orbit (+24 more)

### Community 99 - "gifsru.ts"
Cohesion: 0.20
Nodes (12): createGifsRuProvider(), call(), load(), login(), tokenOf(), imageOnly(), MediaObject, parseGifsRuPage() (+4 more)

### Community 100 - "useComments"
Cohesion: 0.16
Nodes (18): getCommentReplies(), getComments(), setCommentLike(), rememberCommentGif(), flatten(), merge(), remember(), rootOf() (+10 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.07
Nodes (34): addForumMessage(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), setForumBest(), setForumMessageLike() (+26 more)

### Community 102 - "filters.ts"
Cohesion: 0.07
Nodes (45): AdData, ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, adComparablePrice(), adDistrict() (+37 more)

### Community 103 - "messages/routes.ts"
Cohesion: 0.09
Nodes (16): Deps, idParam, registerMessagesRoutes(), accountOf(), me(), clearHistory(), deleteMessage(), emit() (+8 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.06
Nodes (39): getFriendRequests(), getFriends(), getMentionable(), endOtherSessions(), endSessionById(), getLoginHistory(), getSessions(), AccountSession (+31 more)

### Community 107 - "messages/live.ts"
Cohesion: 0.09
Nodes (23): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+15 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "features/events/events.ts"
Cohesion: 0.21
Nodes (10): EVENT_FILTERS, EventFilter, filterEvents(), pad(), startOfDay(), list, now, UniEvent (+2 more)

### Community 110 - "StoryCamera"
Cohesion: 0.31
Nodes (8): AnimatedCircle, StoryCamera(), onCaptureLongPress(), onCapturePress(), onCaptureRelease(), shoot(), startVideo(), stopVideo()

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.12
Nodes (26): styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet (+18 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.07
Nodes (24): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+16 more)

### Community 114 - "features/rooms/moderation.ts"
Cohesion: 0.13
Nodes (16): castBallot(), clockOptions, dayOptions, kickButtonTitle(), kickFor(), muteFor(), noVotesText(), secondsLeft() (+8 more)

### Community 115 - "sendMessage"
Cohesion: 0.15
Nodes (23): afterSend(), badRequest(), cannotWrite(), decodeCursor(), editMessage(), emitMessage(), encodeCursor(), kindOf() (+15 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signupForm.ts"
Cohesion: 0.08
Nodes (32): GENDERS, SignupScreen(), chain(), submit(), styles, BirthDateField(), CalendarGlyph(), CheckLine() (+24 more)

### Community 118 - "drizzle-orm"
Cohesion: 0.03
Nodes (72): newPost(), newReportedPost(), adContacts, adFavorites, adPhotos, ads, adViews, personaLinks (+64 more)

### Community 119 - "events/api.ts"
Cohesion: 0.11
Nodes (14): attendEvent(), getEvent(), getEvents(), removeEventReminder(), setEventReminder(), unattendEvent(), toggle(), EventsState (+6 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.10
Nodes (24): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+16 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.11
Nodes (20): react-native-reanimated@4.7.1, react-native-svg@15.16.0, line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Frame (+12 more)

### Community 122 - "geo.ts"
Cohesion: 0.13
Nodes (18): isBlocked(), near(), Obstacle, walk(), campus, Box, centroid(), closestOnSegment() (+10 more)

### Community 123 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, db:seed, db:studio, dev, events:demo, start, test, typecheck

### Community 124 - "ads/api.ts"
Cohesion: 0.10
Nodes (21): AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds(), getAdStats(), getFavorites() (+13 more)

### Community 125 - "Проверка приложения и бэкенда — 2026-12-07"
Cohesion: 0.12
Nodes (16): 10. Каталог: Форум, 11. Каталог: Афиша, 1. Приветствие, 2. Регистрация и вход, 3. Лента (посты, лайки, комментарии, GIF, поиск людей), 4. Истории, 5. Личные сообщения, 6. Уведомления (+8 more)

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
Cohesion: 0.13
Nodes (15): createControls(), STICK_RADIUS, StickView, Map3DScreen(), styles, Indoor, maps, MiniMap (+7 more)

### Community 132 - "ProfileView.tsx"
Cohesion: 0.12
Nodes (20): detectService(), HOSTS, LinkService, MAX_LINKS, normalizeLink(), SERVICE_LABEL, LETTERS, ServiceLogo() (+12 more)

### Community 133 - "src/index.ts"
Cohesion: 0.03
Nodes (94): getMyLike(), likedContext(), likedHref(), AppDeps, buildApp(), errorBody(), authenticate(), ErrorText (+86 more)

### Community 134 - "useReduceMotion"
Cohesion: 0.07
Nodes (49): GifSheet(), GifTile(), styles, Gif, storyTextColor(), FLASHES, Mode, MODE_LABEL (+41 more)

### Community 135 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 136 - "stories/api.ts"
Cohesion: 0.12
Nodes (11): deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), setStoryLike(), author, story, pickGif() (+3 more)

### Community 137 - "rent.ts"
Cohesion: 0.11
Nodes (36): NewAd_rent(), AddressField(), DISTRICTS, DistrictSheet(), FloatingField(), SectionLabel(), Audience, DistrictChoice (+28 more)

### Community 138 - "FullCatalogHome.tsx"
Cohesion: 0.11
Nodes (32): CatalogScreen(), styles, AdRow(), AdRowProps, styles, Ad, formatAdPrice(), useAdsSearch() (+24 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "stories/stories.ts"
Cohesion: 0.05
Nodes (37): createPhotoStoryRequestSchema, CreateStoryReplyInput, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId (+29 more)

### Community 141 - "PrivacyBody.tsx"
Cohesion: 0.03
Nodes (143): MyAdsRoute(), run(), create(), openFile(), run(), GUEST_ITEMS, ItemBody(), SettingsItemScreen() (+135 more)

### Community 142 - "ParticipantActions.tsx"
Cohesion: 0.14
Nodes (14): reportToAdmins(), setPersonalMute(), startVote(), voteBusyHint(), Mode, ParticipantActions(), confirmVote(), run() (+6 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

### Community 146 - "realtime.ts"
Cohesion: 0.14
Nodes (9): BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket(), emitTyping(), markOffline(), onlineKey() (+1 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 149 - "demoEvents.ts"
Cohesion: 0.25
Nodes (6): adminToken(), api(), config, DEMO, Json, soon

### Community 150 - "notifications/format.test.ts"
Cohesion: 0.17
Nodes (9): expo-notifications@~58.1.11, ACTIONS, notificationParts(), notificationText(), anna, safePushPath(), usePushTaps(), NotificationItem (+1 more)

### Community 151 - "Greeting.tsx"
Cohesion: 0.22
Nodes (9): WeatherGlyph(), Greeting(), styles, firstNameOf(), greetingFor(), formatTemp(), TEST_WEATHER, Weather (+1 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "JobForm.tsx"
Cohesion: 0.12
Nodes (31): NewAd_job(), InlineSelect(), EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched() (+23 more)

### Community 155 - "commentThreads.ts"
Cohesion: 0.15
Nodes (14): ancestorsOf(), buildTree(), own(), parentNode(), setDepth(), setMissing(), trueDepth(), MAX_DEPTH (+6 more)

### Community 156 - "src/events/events.ts"
Cohesion: 0.08
Nodes (25): CreateEventRequest, createEventRequestSchema, EVENT_AVATARS_MAX, EVENT_DEFAULT_DURATION_MS, EVENT_DESCRIPTION_MAX, EVENT_MAP_PLACE_MAX, EVENT_MAX_AHEAD_MS, EVENT_MAX_DURATION_MS (+17 more)

### Community 159 - "events/service.ts"
Cohesion: 0.09
Nodes (32): idParam, registerEventsRoutes(), accountOf(), admin(), tapper(), alreadyOver(), checkCover(), checkDates() (+24 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 162 - "StoryOverlayView.tsx"
Cohesion: 0.17
Nodes (12): DEFAULT_PHOTO, mono, OverlayCanvas(), OverlayItemBody(), PhotoBackdrop(), Placed(), script, serif (+4 more)

### Community 163 - "chat.ts"
Cohesion: 0.24
Nodes (10): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, sameDay(), countdown(), Reply (+2 more)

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

### Community 168 - "inPolygon"
Cohesion: 0.24
Nodes (7): inPolygon(), groundHeight(), indoorParts(), inZone(), onFloor(), step(), zoneHeight()

### Community 169 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 173 - "theme.ts"
Cohesion: 0.02
Nodes (171): CHOICES, styles, GROUPS, ScheduleScreen(), styles, State, styles, Placeholder() (+163 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 176 - "StoryTextComposer.tsx"
Cohesion: 0.17
Nodes (10): FONT_STYLE, ALIGN_LABEL, AlignGlyph(), line(), ALIGNS, BG_LABEL, BGS, Draft (+2 more)

### Community 177 - "useSignedIn"
Cohesion: 0.03
Nodes (113): NewAdChooser(), AdminRoute(), Navigation(), RootLayout(), ThemedStatusBar(), LoadState, PostScreen(), PostWithComments() (+105 more)

### Community 178 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 179 - "messages/api.ts"
Cohesion: 0.08
Nodes (10): deleteMessage(), editMessage(), getMedia(), getMessages(), getMessagesUntil(), markRead(), page(), reactToMessage() (+2 more)

### Community 180 - "VoiceMenu.tsx"
Cohesion: 0.10
Nodes (28): getSlots(), createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles (+20 more)

### Community 181 - "ads/store.ts"
Cohesion: 0.08
Nodes (23): FavoritesRoute(), AdStatsRoute(), AdFilters, EMPTY, emptyFiltersForSearch, known, listeners, ListState (+15 more)

### Community 183 - "chatSearch.ts"
Cohesion: 0.24
Nodes (6): searchMessages(), CHAT_SEARCH_DELAY_MS, ChatSearchState, HighlightPart, highlightParts(), useChatSearch()

### Community 184 - "StoryControls.tsx"
Cohesion: 0.14
Nodes (23): CHROME_DIM, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles (+15 more)

### Community 185 - "birth.ts"
Cohesion: 0.42
Nodes (7): ageOn(), formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today

### Community 189 - "shared/src/core/errors.ts"
Cohesion: 0.25
Nodes (6): ERROR_CODES, ErrorCode, ErrorParams, errorParamsSchema, ErrorResponse, errorResponseSchema

### Community 190 - "StoryIcons.tsx"
Cohesion: 0.46
Nodes (7): BrushGlyph(), EyeIcon(), FlashIcon(), FlipCameraIcon(), line(), PhotoIcon(), UndoIcon()

### Community 191 - "devSessions.ts"
Cohesion: 0.14
Nodes (23): cancel(), close(), publish(), devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read() (+15 more)

### Community 193 - "weekSchedule.ts"
Cohesion: 0.29
Nodes (7): DayGroup, dayLabel(), dayOptions, daysBetween(), groupSlotsByDay(), startOfDay(), now

### Community 195 - "nicknameStore.ts"
Cohesion: 0.32
Nodes (6): current, emit(), listeners, setNickname(), subscribe(), useNickname()

### Community 196 - "BirthDatePicker"
Cohesion: 0.23
Nodes (11): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+3 more)

### Community 199 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 200 - "core/gifs.ts"
Cohesion: 0.29
Nodes (5): GIF_QUERY_MAX, GIFS_PAGE_SIZE, gifSchema, gifsTrendingQuerySchema, gifUrlSchema

### Community 202 - "storyBackgrounds.ts"
Cohesion: 0.36
Nodes (5): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, STORY_TEXT_BGS, StoryTextBg

### Community 204 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 206 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 209 - "Перед запуском"
Cohesion: 0.18
Nodes (10): Автопроверка на GitHub перед слиянием, Выключить всё «для разработки», Живые события личных сообщений — задать `REDIS_URL`, Индексы в базе для профиля и постов — сделано, Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Ограничить загрузку фото, Перед запуском (+2 more)

### Community 213 - "EditProfile.tsx"
Cohesion: 0.09
Nodes (20): ProfileEditScreen(), COURSES, EditProfile(), goTo(), toBirth(), ErrorLine(), FadeText(), Group() (+12 more)

### Community 214 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 221 - "gif/gifs.ts"
Cohesion: 0.25
Nodes (13): fetchGifs(), GifBrowser(), loadMore(), onScroll(), appendGifs(), fromServerGif(), searchTestGifs(), ShownGif (+5 more)

### Community 227 - "lib/push.ts"
Cohesion: 0.19
Nodes (21): expo-secure-store@~58.0.3, registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup() (+13 more)

### Community 228 - "demoComments.ts"
Cohesion: 0.20
Nodes (8): rememberReply(), build(), DEMO_POST_AUTHOR, demoFields(), make(), minutesAgo(), people, useDemoComments()

### Community 229 - "Перевод интерфейса"
Cohesion: 0.40
Nodes (4): Как писать код, Перевод интерфейса, Проверка, Тексты

### Community 238 - "commentGifs.ts"
Cohesion: 0.31
Nodes (8): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, subscribe(), gif, useCommentGif(), visibleCommentText()

### Community 240 - "ProfileForm.tsx"
Cohesion: 0.14
Nodes (18): ProfileSetupScreen(), useAvatarPhoto(), remove(), checkNickname(), NICK_MAX, NICK_MIN, NicknameCheck, nickRules() (+10 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2239 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `PrivacyBody.tsx` to `dateFormat`, `moderation/service.ts`, `forum-topic.tsx`, `chat.ts`, `src/index.ts`, `features/forum/forum.ts`, `Comments.tsx`, `useReduceMotion`, `rent.ts`, `FullCatalogHome.tsx`, `admin.ts`, `eventsView.ts`, `ProfileView.tsx`, `FormParts.tsx`, `ParticipantActions.tsx`, `ServiceForm.tsx`, `stories/api.ts`, `showToast`, `useColors`, `forum/service.ts`, `notifications/format.test.ts`, `Greeting.tsx`, `forgot-password.tsx`, `uploadMedia`, `JobForm.tsx`, `i18n/index.ts`, `StoryOverlayView.tsx`, `chat.ts`, `StoryEditor`, `theme.ts`, `voice.web.ts`, `FilterSheet.tsx`, `AccountPages.tsx`, `useSignedIn`, `persona/service.ts`, `call.tsx`, `messages/api.ts`, `VoiceMenu.tsx`, `attachments.ts`, `icons.tsx`, `StoryControls.tsx`, `birth.ts`, `ads.ts`, `editAd.ts`, `devSessions.ts`, `profileCache.ts`, `weekSchedule.ts`, `BirthDatePicker`, `lib/api.ts`, `ZoomPage`, `adDetail.ts`, `ma`, `AvatarCropper.tsx`, `EditProfile.tsx`, `sort.ts`, `FriendsScreen`, `SellForm.tsx`, `gif/gifs.ts`, `c`, `NotificationsScreen.tsx`, `mocks/voice.ts`, `lib/push.ts`, `forum/store.ts`, `Перевод интерфейса`, `features/events/events.ts`, `StoryCamera`, `request`, `ProfileForm.tsx`, `AddressField.tsx`, `features/rooms/moderation.ts`, `signupForm.ts`, `StoryTextComposer.tsx`, `Emblem.tsx`, `ads/api.ts`?**
  _High betweenness centrality (0.201) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dateFormat` be split into smaller, more focused modules?**
  _Cohesion score 0.1206896551724138 - nodes in this community are weakly interconnected._
- **Why does `react` connect `theme.ts` to `dateFormat`, `forum-topic.tsx`, `Map3DScreen.tsx`, `ProfileView.tsx`, `features/forum/forum.ts`, `Comments.tsx`, `useReduceMotion`, `rent.ts`, `FullCatalogHome.tsx`, `PrivacyBody.tsx`, `FormParts.tsx`, `posts/service.ts`, `ServiceForm.tsx`, `ParticipantActions.tsx`, `showToast`, `useColors`, `notifications/format.test.ts`, `Greeting.tsx`, `forgot-password.tsx`, `uploadMedia`, `JobForm.tsx`, `i18n/index.ts`, `mobile/package.json`, `StoryOverlayView.tsx`, `AccountPages.tsx`, `voice.web.ts`, `FilterSheet.tsx`, `StoryTextComposer.tsx`, `useSignedIn`, `persona/service.ts`, `call.tsx`, `VoiceMenu.tsx`, `ads/store.ts`, `icons.tsx`, `chatSearch.ts`, `StoryControls.tsx`, `profileCache.ts`, `nicknameStore.ts`, `AvatarCropper.tsx`, `EditProfile.tsx`, `SellForm.tsx`, `mocks/voice.ts`, `NotificationsScreen.tsx`, `Scene.tsx`, `lib/push.ts`, `demoComments.ts`, `forum/store.ts`, `messages/live.ts`, `commentGifs.ts`, `AddressField.tsx`, `StoryCanvas.tsx`, `features/rooms/moderation.ts`, `ProfileForm.tsx`, `signupForm.ts`, `events/api.ts`, `MapChrome.tsx`, `Emblem.tsx`, `ads/api.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._