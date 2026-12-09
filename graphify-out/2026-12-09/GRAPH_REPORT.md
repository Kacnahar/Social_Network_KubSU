# Graph Report - Social_Network_KubSU  (2026-12-08)

## Corpus Check
- 734 files · ~720,240 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6422 nodes · 21602 edges · 229 communities (172 shown, 57 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 645 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `730fbafe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AdminScreen.tsx
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- thread.test.ts
- profile/service.ts
- showToast
- Button
- i18n.test.mjs
- events.tsx
- useFeed.ts
- withOwnMonths
- modules/ads/service.ts
- ref_vitest
- EditProfile
- posts/service.ts
- src/ads/ads.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryTextComposer.tsx
- messages/service.ts
- forum/service.ts
- sendMessage
- src/forum/forum.ts
- VoiceHome.tsx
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
- StoryFlow.tsx
- Группа 37
- Группа 38
- Группа 39
- Группа 40
- Группа 41
- ha
- Группа 43
- Группа 44
- profileCache.ts
- voice.web.ts
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- Проверка приложения и бэкенда — 2026-12-07
- rooms/api.ts
- Группа 52
- VoiceHome.tsx
- attachments.ts
- features/forum/forum.ts
- blocks/service.ts
- Группа 57
- ads.ts
- editAd.ts
- @app/shared@workspace:*
- Группа 61
- gif/gifs.ts
- Группа 63
- Группа 64
- lib/push.ts
- math
- build
- AccountPages.tsx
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
- messages/messages.ts
- resources.ts
- draco_decoder.js
- sort.ts
- schema/messages.ts
- Map3DScreen.tsx
- RentForm.tsx
- friends.ts
- c
- notifications.ts
- build_campus.py
- W
- Scene.tsx
- StoryOverlayView.tsx
- useComments
- forum/store.ts
- filters.ts
- JobForm.tsx
- cone
- map3d-osm.mjs
- profile.ts
- messages/live.ts
- build-addresses.py
- VoiceMenu.tsx
- EventsScreen
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- forum/api.ts
- ComposeScreen
- createRedisBus
- signup.tsx
- src/index.ts
- call.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/api.ts
- FriendsScreen
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- inPolygon
- uploadMessageFile
- StoryCamera.tsx
- StoryEditor
- Greeting.tsx
- adDetail.ts
- MyAdsScreen.tsx
- friends/testData.ts
- stories/stories.ts
- t
- share.ts
- 3D-карта: какие фото нужны
- stairs
- favorites.ts
- coverPlaceholder.ts
- korp_l
- Props
- demoEvents.ts
- TimeWheels.tsx
- scripts
- callRuntimeCallbacks
- SessionContextValue
- SellForm.tsx
- zoneProps
- src/events/events.ts
- Props
- Shared
- events/service.ts
- design-screen.md
- PostWithCommentsProps
- BirthDatePicker
- birth.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- useSignedIn
- react-native
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- Options
- friends/api.ts
- reminderLabel
- createGifsRuProvider
- features/posts/live.ts
- RoomControlsProps
- scheduleExample.ts
- Props
- privacyApi.ts
- createLiveKitGateway
- Props
- Props
- QuickAction
- Props
- features/forum/live.ts
- request
- Props
- Props
- CircleProps
- NotificationsButton.tsx
- RealtimeBus
- CodeFieldProps
- ConfirmDialogProps
- setup
- verification.ts
- prefs.ts
- LatestSaver
- usePublishAd
- createLatestSaver
- Props
- ZoomPage
- drizzle-kit
- ParticipantList.tsx
- Перед запуском
- @electric-sql/pglite
- Props
- Props
- useColors
- likes/service.ts
- expo-server-sdk
- notifications/format.test.ts
- Props
- likes.ts
- MessagesDeps
- Props
- ChatComposer.tsx
- Props
- Scroller
- CommentListProps
- PostCardProps
- Props
- Props
- PressableAction

## God Nodes (most connected - your core abstractions)
1. `t()` - 615 edges
2. `useColors()` - 418 edges
3. `ha()` - 234 edges
4. `react-native` - 209 edges
5. `react` - 199 edges
6. `useSignedIn()` - 183 edges
7. `request()` - 154 edges
8. `type` - 149 edges
9. `ja()` - 144 edges
10. `Button()` - 136 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/api-builder.md → packages/shared/src/core/roles.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/app-connector.md → packages/shared/src/core/roles.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (229 total, 57 thin omitted)

### Community 0 - "AdminScreen.tsx"
Cohesion: 0.05
Nodes (74): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+66 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.06
Nodes (62): roomPersonalMutes, leaveRoom(), applyPassedVote(), blockedUntil(), castBallot(), countBallots(), expireDueVotes(), getRoomState() (+54 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.08
Nodes (43): CatalogScreen(), styles, AdRow(), formatAdPrice(), useAdsSearch(), AskGlyph(), BriefcaseGlyph(), ChatGlyph() (+35 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, drizzle-orm@^0.45.4, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, @fastify/websocket@^11.3.8, livekit-server-sdk@^2.20.1, pg@^8.23.1 (+9 more)

### Community 5 - "profile/service.ts"
Cohesion: 0.06
Nodes (54): AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), UNAUTHORIZED, unauthorized() (+46 more)

### Community 6 - "showToast"
Cohesion: 0.03
Nodes (114): create(), ChatRoute(), MessagesScreen(), searchable(), SearchScreen(), loadMore(), note(), State (+106 more)

### Community 7 - "Button"
Cohesion: 0.03
Nodes (111): FRIEND_TITLE, FriendButton(), press(), run(), LoadState, ProfileByIdScreen(), styles, UnblockButton() (+103 more)

### Community 8 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 9 - "events.tsx"
Cohesion: 0.14
Nodes (18): styles, getEvent(), EventCard(), styles, coverUri(), coverSeed(), EVENT_CATEGORY_LABEL, EVENT_FILTER_OPTIONS (+10 more)

### Community 10 - "useFeed.ts"
Cohesion: 0.12
Nodes (9): getFeed(), post, FeedPage, mergeFirstPage(), Feed, FeedState, useFeed(), Post (+1 more)

### Community 12 - "modules/ads/service.ts"
Cohesion: 0.15
Nodes (35): idParam, listQuerySchema, pageQuerySchema, registerAdsRoutes(), statsQuerySchema, acceptsStrangers(), AD_LIST_LIMIT_MAX, adNotFound() (+27 more)

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (133): newPost(), newReportedPost(), sourceFiles(), serverDir, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, loadConfig() (+125 more)

### Community 14 - "EditProfile"
Cohesion: 0.06
Nodes (39): EditProfile(), goTo(), submit(), toBirth(), ErrorLine(), Group(), Hint(), Row() (+31 more)

### Community 15 - "posts/service.ts"
Cohesion: 0.04
Nodes (108): isBlockedEitherWay(), notBlockedWith(), unlessBlocked(), userNotFound(), idParam, registerFriendsRoutes(), allows(), areFriends() (+100 more)

### Community 16 - "src/ads/ads.ts"
Cohesion: 0.05
Nodes (36): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_LIFETIME_DAYS, AD_PAGE_SIZE (+28 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryTextComposer.tsx"
Cohesion: 0.09
Nodes (35): CHROME_DIM, CHROME_ICON, styles, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph() (+27 more)

### Community 20 - "messages/service.ts"
Cohesion: 0.10
Nodes (34): lastSeenFor(), PRESENCE_REFRESH_MS, registerMessagesSocket(), adVisibleTo(), afterSend(), checkShare(), missing(), ConversationRow (+26 more)

### Community 21 - "forum/service.ts"
Cohesion: 0.08
Nodes (60): findAdmin(), blockSidesOf(), hasBlocked(), notBlockedBy(), validationError(), notifySafely(), findProfileId(), viewerOf() (+52 more)

### Community 22 - "sendMessage"
Cohesion: 0.12
Nodes (31): registerMessagesRoutes(), accountOf(), me(), badRequest(), cannotWrite(), clearHistory(), decodeCursor(), deleteMessage() (+23 more)

### Community 23 - "src/forum/forum.ts"
Cohesion: 0.08
Nodes (23): BestMessageRequest, bestMessageRequestSchema, createForumMessageRequestSchema, createForumTopicRequestSchema, ExtendForumTopicRequest, extendForumTopicRequestSchema, FORUM_DEFAULT_LIFETIME, FORUM_DEV_LIFETIME (+15 more)

### Community 24 - "VoiceHome.tsx"
Cohesion: 0.10
Nodes (22): LoginScreen(), byCode(), submit(), styles, SignupScreen(), chain(), Ymd, AuthFormScreen() (+14 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (118): Config, deleteAccount(), changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup() (+110 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.07
Nodes (47): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+39 more)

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
Cohesion: 0.04
Nodes (66): SettingsScreen(), styles, GUEST_ITEMS, ItemBody(), styles, ThemeBody(), TITLES, Props (+58 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (72): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+64 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.07
Nodes (56): sharp@^0.35.5, purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications() (+48 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "StoryFlow.tsx"
Cohesion: 0.15
Nodes (13): createStory(), Step, StoryFlow(), done(), publishPhoto(), publishText(), styles, VideoNotice() (+5 more)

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

### Community 45 - "profileCache.ts"
Cohesion: 0.17
Nodes (13): DateParts, fromIsoDate(), toIsoDate(), DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current (+5 more)

### Community 46 - "voice.web.ts"
Cohesion: 0.13
Nodes (12): livekit-client@^2.25.0, call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported (+4 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.08
Nodes (53): AdFilters, asksAudienceIn(), countActive(), emptyFilters(), FILTER_CATEGORIES, FilterCategory, filterCategoryOf(), FilterGroup (+45 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.09
Nodes (39): onBlock(), listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, ALWAYS_ON_NOTIFICATION_TYPES (+31 more)

### Community 50 - "Проверка приложения и бэкенда — 2026-12-07"
Cohesion: 0.12
Nodes (16): 10. Каталог: Форум, 11. Каталог: Афиша, 1. Приветствие, 2. Регистрация и вход, 3. Лента (посты, лайки, комментарии, GIF, поиск людей), 4. Истории, 5. Личные сообщения, 6. Уведомления (+8 more)

### Community 51 - "rooms/api.ts"
Cohesion: 0.07
Nodes (44): castBallot(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins(), setHand(), setPersonalMute(), startVote() (+36 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.07
Nodes (41): submit(), rules(), styles, VoiceSettingsScreen(), save(), VoiceScreen(), InputHandle, setNickname() (+33 more)

### Community 54 - "attachments.ts"
Cohesion: 0.14
Nodes (23): uploadForumFile(), attachmentId(), ATTACHMENTS_MAX, EXT, FILE_KIND_LABEL, FILE_MAX_BYTES, FILE_TYPES, fileAttachment() (+15 more)

### Community 55 - "features/forum/forum.ts"
Cohesion: 0.05
Nodes (74): ForumScreen(), openSection(), styles, ForumTopicScreen(), back(), remove(), attachmentsPreview(), CategoryTile() (+66 more)

### Community 56 - "blocks/service.ts"
Cohesion: 0.04
Nodes (60): blockUser(), authenticate(), cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me() (+52 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (46): SectionScreen(), AdRowProps, styles, Ad, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS (+38 more)

### Community 59 - "editAd.ts"
Cohesion: 0.15
Nodes (23): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+15 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "gif/gifs.ts"
Cohesion: 0.06
Nodes (45): fetchGifs(), GifBrowser(), loadMore(), onScroll(), appendGifs(), fromServerGif(), Gif, searchTestGifs() (+37 more)

### Community 65 - "lib/push.ts"
Cohesion: 0.19
Nodes (21): expo-secure-store@~58.0.3, registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup() (+13 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "AccountPages.tsx"
Cohesion: 0.12
Nodes (30): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+22 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.15
Nodes (26): NewAd_service(), DistrictSheet(), InlineSelect(), asksAudience(), emptyServiceDraft(), EXPERIENCES, formatServicePrice(), isServiceReady() (+18 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "messages/messages.ts"
Cohesion: 0.04
Nodes (63): deleteMessage(), editMessage(), getMessages(), markRead(), page(), reactToMessage(), loadOlder(), Deps (+55 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 90 - "schema/messages.ts"
Cohesion: 0.13
Nodes (10): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions, Person, MESSAGE_REACTIONS (+2 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.09
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.10
Nodes (39): NewAd_rent(), DISTRICTS, AMENITIES, Amenity, Audience, AUDIENCES, DistrictChoice, districtLabel() (+31 more)

### Community 93 - "friends.ts"
Cohesion: 0.12
Nodes (15): Audience, audienceSchema, EndSessionsResponse, friendItemSchema, FriendRequests, FriendshipResponse, FRIENDSHIPS, friendshipSchema (+7 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications.ts"
Cohesion: 0.10
Nodes (24): getNotificationSettings(), saveNotificationSettings(), expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, notificationItemSchema (+16 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.11
Nodes (25): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+17 more)

### Community 99 - "StoryOverlayView.tsx"
Cohesion: 0.18
Nodes (11): DEFAULT_PHOTO, mono, OverlayCanvas(), PhotoBackdrop(), Placed(), script, serif, StoryFont (+3 more)

### Community 100 - "useComments"
Cohesion: 0.16
Nodes (18): getCommentReplies(), getComments(), setCommentLike(), flatten(), merge(), remember(), rootOf(), useComments() (+10 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.11
Nodes (21): createForumTopic(), deleteForumTopic(), extendForumTopic(), getForumThread(), fromServer(), dropTopic(), listeners, NO_REPLIES (+13 more)

### Community 102 - "filters.ts"
Cohesion: 0.07
Nodes (45): AdData, ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, adComparablePrice(), adDistrict() (+37 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.14
Nodes (27): EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX, JOB_COMPANY_MAX (+19 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.10
Nodes (17): dateOnlySchema, DEFAULT_PROFILE_PRIVACY, PrivacyResponse, PROFILE_COURSE_MAX, PROFILE_DEPARTMENT_MAX, PROFILE_FACULTY_MAX, PROFILE_LINK_MAX, PROFILE_LINKS_MAX (+9 more)

### Community 107 - "messages/live.ts"
Cohesion: 0.11
Nodes (23): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+15 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.06
Nodes (42): getPersona(), createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles (+34 more)

### Community 110 - "EventsScreen"
Cohesion: 0.21
Nodes (9): EventsScreen(), canRemind(), customTimeProblem(), ReminderOption, reminderOptions(), event, now, EventReminderPreset (+1 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.13
Nodes (24): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+16 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.06
Nodes (39): react-native-gesture-handler@~3.3.0, react-native-reanimated@4.7.1, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium() (+31 more)

### Community 114 - "forum/api.ts"
Cohesion: 0.10
Nodes (19): addForumMessage(), deleteForumMessage(), getForumTopics(), setForumBest(), setForumMessageLike(), setForumTopicLike(), addReply(), patchReplies() (+11 more)

### Community 115 - "ComposeScreen"
Cohesion: 0.29
Nodes (9): ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), publish(), takePhoto(), GifIcon() (+1 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.11
Nodes (27): GENDERS, submit(), styles, parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), displayNameOf() (+19 more)

### Community 118 - "src/index.ts"
Cohesion: 0.03
Nodes (61): AppDeps, buildApp(), errorBody(), ErrorText, FILE_TOO_LARGE, FILE_TYPE, INTERNAL, isUploadRoute() (+53 more)

### Community 119 - "call.tsx"
Cohesion: 0.11
Nodes (30): AdScreen(), Navigation(), RootLayout(), ThemedStatusBar(), LoadState, PostScreen(), PostWithComments(), styles (+22 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.13
Nodes (15): centroid(), CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph() (+7 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.12
Nodes (19): expo-sensors@~58.0.5, line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame (+11 more)

### Community 122 - "geo.ts"
Cohesion: 0.13
Nodes (19): isBlocked(), near(), Obstacle, obstacleOf(), walk(), Box, boxOf(), closestOnSegment() (+11 more)

### Community 123 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, db:seed, db:studio, dev, events:demo, start, test, typecheck

### Community 124 - "ads/api.ts"
Cohesion: 0.06
Nodes (45): FavoritesRoute(), AdStatsRoute(), AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds() (+37 more)

### Community 125 - "FriendsScreen"
Cohesion: 0.18
Nodes (7): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), tabLabel(), removeFriend()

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
Nodes (15): campus, pointsOf(), Indoor, indoor, maps, MiniMap, near(), onMiniMap() (+7 more)

### Community 132 - "inPolygon"
Cohesion: 0.24
Nodes (7): inPolygon(), groundHeight(), indoorParts(), inZone(), onFloor(), step(), zoneHeight()

### Community 133 - "uploadMessageFile"
Cohesion: 0.20
Nodes (8): cleanFileName(), matchesType(), nameForType(), TYPE_EXTENSIONS, fileLimit, uploadMessageFile(), invalid(), MESSAGE_FILE_NAME_MAX

### Community 134 - "StoryCamera.tsx"
Cohesion: 0.08
Nodes (36): GifSheet(), nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode (+28 more)

### Community 135 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 136 - "Greeting.tsx"
Cohesion: 0.22
Nodes (9): WeatherGlyph(), Greeting(), styles, firstNameOf(), greetingFor(), formatTemp(), TEST_WEATHER, Weather (+1 more)

### Community 137 - "adDetail.ts"
Cohesion: 0.14
Nodes (19): AdType, AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+11 more)

### Community 138 - "MyAdsScreen.tsx"
Cohesion: 0.06
Nodes (38): CHOICES, styles, NotificationsRoute(), AdCard(), cardPrice(), AdsListData, Cell, FavoritesScreen() (+30 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.16
Nodes (17): getMentionable(), FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW (+9 more)

### Community 140 - "stories/stories.ts"
Cohesion: 0.06
Nodes (38): deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, remove(), createPhotoStoryRequestSchema (+30 more)

### Community 141 - "t"
Cohesion: 0.04
Nodes (88): openFile(), WelcomeScreen(), enterAsGuest(), getBlocked(), downloadForumFile(), openForumFile(), AboutBody(), share() (+80 more)

### Community 142 - "share.ts"
Cohesion: 0.36
Nodes (9): share(), eventDay(), eventTime(), eventTimeRange(), pad(), copyByCommand(), eventLink(), eventShareText() (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "favorites.ts"
Cohesion: 0.31
Nodes (7): setFavorite(), listeners, pending, subscribe(), toggleFavorite(), useIsFavorite(), adsChanged

### Community 146 - "coverPlaceholder.ts"
Cohesion: 0.42
Nodes (8): cache, chunk(), crc32(), crcTable, testPhoto(), testPhotos(), u32(), zlibStored()

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 149 - "demoEvents.ts"
Cohesion: 0.25
Nodes (6): adminToken(), api(), config, DEMO, Json, soon

### Community 150 - "TimeWheels.tsx"
Cohesion: 0.15
Nodes (18): ReminderSheet(), ReminderSheetOption, styles, clampTime(), dayLabel(), pad(), Props, startOfDay() (+10 more)

### Community 151 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "SellForm.tsx"
Cohesion: 0.09
Nodes (41): NewAd_job(), NewAd_sell(), NewTopicScreen(), CategorySheet(), back(), choose(), go(), FloatingField() (+33 more)

### Community 156 - "src/events/events.ts"
Cohesion: 0.07
Nodes (33): attendEvent(), unattendEvent(), toggle(), CreateEventRequest, createEventRequestSchema, EVENT_AVATARS_MAX, EVENT_DEFAULT_DURATION_MS, EVENT_DESCRIPTION_MAX (+25 more)

### Community 159 - "events/service.ts"
Cohesion: 0.06
Nodes (34): findOwnMedia(), Headers, Item, idParam, registerEventsRoutes(), accountOf(), admin(), tapper() (+26 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 162 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 163 - "birth.ts"
Cohesion: 0.42
Nodes (7): ageOn(), formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today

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

### Community 168 - "useSignedIn"
Cohesion: 0.04
Nodes (61): MyAdsRoute(), run(), NewAdChooser(), useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), SettingsItemScreen(), SettingsPageScreen() (+53 more)

### Community 169 - "react-native"
Cohesion: 0.03
Nodes (135): ForumSectionScreen(), styles, styles, GROUPS, ScheduleScreen(), styles, ListSection(), styles (+127 more)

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
Nodes (26): TAB_BAR, CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon(), ItemProps, LABELS, styles (+18 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 176 - "friends/api.ts"
Cohesion: 0.22
Nodes (8): getFriendRequests(), getFriends(), getProfileFriends(), friendRequestsSchema, Friendship, friendshipResponseSchema, friendsListSchema, mentionableSchema

### Community 177 - "reminderLabel"
Cohesion: 0.43
Nodes (5): removeEventReminder(), setEventReminder(), reminderLabel(), useReminder(), run()

### Community 178 - "createGifsRuProvider"
Cohesion: 0.46
Nodes (6): createGifsRuProvider(), call(), load(), login(), tokenOf(), tokenExpiry()

### Community 179 - "features/posts/live.ts"
Cohesion: 0.32
Nodes (7): commentsLiveUrl(), FINAL_CLOSE_CODES, parseLiveEvent(), useCommentEvents(), API_URL, CommentLiveEvent, commentLiveEventSchema

### Community 181 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 183 - "privacyApi.ts"
Cohesion: 0.25
Nodes (7): endOtherSessions(), endSessionsResponseSchema, LoginEvent, loginHistorySchema, privacyResponseSchema, ProfilePrivacy, UpdatePrivacyRequest

### Community 190 - "features/forum/live.ts"
Cohesion: 0.38
Nodes (6): forumLiveUrl(), FINAL_CLOSE_CODES, parseForumEvent(), useForumEvents(), ForumLiveEvent, forumLiveEventSchema

### Community 191 - "request"
Cohesion: 0.05
Nodes (76): VerifyScreen(), resend(), submit(), Body, devLoginToken(), ensureTestSession(), isTestEmail(), profileFor() (+68 more)

### Community 195 - "NotificationsButton.tsx"
Cohesion: 0.21
Nodes (12): getNotifications(), getUnreadCount(), BellLine(), NotificationsButton(), styles, useUnreadSync(), useNotifications(), more() (+4 more)

### Community 199 - "setup"
Cohesion: 0.40
Nodes (5): photo(), setup(), call(), publish(), upload()

### Community 200 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 201 - "prefs.ts"
Cohesion: 0.33
Nodes (8): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe()

### Community 203 - "usePublishAd"
Cohesion: 0.83
Nodes (3): usePublishAd(), allowMessages(), send()

### Community 204 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 206 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 208 - "ParticipantList.tsx"
Cohesion: 0.14
Nodes (12): MicButton(), Props, styles, Node(), NodeProps, SPRING, Stage(), styles (+4 more)

### Community 209 - "Перед запуском"
Cohesion: 0.18
Nodes (10): Автопроверка на GitHub перед слиянием, Выключить всё «для разработки», Живые события личных сообщений — задать `REDIS_URL`, Индексы в базе для профиля и постов — сделано, Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Ограничить загрузку фото, Перед запуском (+2 more)

### Community 213 - "useColors"
Cohesion: 0.04
Nodes (76): CommentsDemoScreen(), styles, FriendsOfScreen(), action(), add(), setFriendship(), State, styles (+68 more)

### Community 214 - "likes/service.ts"
Cohesion: 0.04
Nodes (64): loadAuthors(), adContacts, adFavorites, adViews, id(), time(), ACCOUNT_CODE_PURPOSES, accountCodes (+56 more)

### Community 216 - "notifications/format.test.ts"
Cohesion: 0.20
Nodes (10): expo-notifications@~58.1.11, ACTIONS, notificationParts(), notificationText(), anna, safePushPath(), usePushTaps(), NotificationItem (+2 more)

### Community 218 - "likes.ts"
Cohesion: 0.11
Nodes (20): getMyLike(), getMyLikes(), keyOf(), useLikes(), drop(), more(), likedContext(), likedHref() (+12 more)

### Community 221 - "ChatComposer.tsx"
Cohesion: 0.03
Nodes (73): MediaRoute(), AdPhoto(), formatPrice(), AdGallery(), PhotoViewer(), Pt, styles, Drag (+65 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1951 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **57 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `AdminScreen.tsx`, `FullCatalogHome.tsx`, `showToast`, `Button`, `Greeting.tsx`, `events.tsx`, `MyAdsScreen.tsx`, `adDetail.ts`, `StoryCamera.tsx`, `StoryEditor`, `share.ts`, `EditProfile`, `friends/testData.ts`, `favorites.ts`, `StoryTextComposer.tsx`, `TimeWheels.tsx`, `VoiceHome.tsx`, `SellForm.tsx`, `i18n/index.ts`, `BirthDatePicker`, `birth.ts`, `StoryFlow.tsx`, `useSignedIn`, `react-native`, `Перевод интерфейса`, `TabBar.tsx`, `voice.web.ts`, `FilterSheet.tsx`, `reminderLabel`, `rooms/api.ts`, `VoiceHome.tsx`, `attachments.ts`, `features/forum/forum.ts`, `ads.ts`, `editAd.ts`, `gif/gifs.ts`, `request`, `lib/push.ts`, `NotificationsButton.tsx`, `AccountPages.tsx`, `usePublishAd`, `ZoomPage`, `ParticipantList.tsx`, `JobForm.tsx`, `ma`, `useColors`, `messages/messages.ts`, `AvatarCropper.tsx`, `notifications/format.test.ts`, `sort.ts`, `likes.ts`, `RentForm.tsx`, `ChatComposer.tsx`, `c`, `StoryOverlayView.tsx`, `useComments`, `forum/store.ts`, `JobForm.tsx`, `VoiceMenu.tsx`, `EventsScreen`, `AddressField.tsx`, `StoryCanvas.tsx`, `forum/api.ts`, `ComposeScreen`, `signup.tsx`, `call.tsx`, `Emblem.tsx`, `FriendsScreen`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AdminScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.04712880347746511 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react-native` to `AdminScreen.tsx`, `FullCatalogHome.tsx`, `showToast`, `Button`, `Greeting.tsx`, `events.tsx`, `MyAdsScreen.tsx`, `useFeed.ts`, `StoryCamera.tsx`, `t`, `friends/testData.ts`, `EditProfile`, `favorites.ts`, `StoryTextComposer.tsx`, `TimeWheels.tsx`, `VoiceHome.tsx`, `SellForm.tsx`, `i18n/index.ts`, `mobile/package.json`, `StoryFlow.tsx`, `useSignedIn`, `profileCache.ts`, `voice.web.ts`, `FilterSheet.tsx`, `TabBar.tsx`, `reminderLabel`, `features/posts/live.ts`, `rooms/api.ts`, `VoiceHome.tsx`, `features/forum/forum.ts`, `features/forum/live.ts`, `request`, `gif/gifs.ts`, `lib/push.ts`, `NotificationsButton.tsx`, `AccountPages.tsx`, `prefs.ts`, `ParticipantList.tsx`, `JobForm.tsx`, `useColors`, `AvatarCropper.tsx`, `notifications/format.test.ts`, `Map3DScreen.tsx`, `RentForm.tsx`, `ChatComposer.tsx`, `Scene.tsx`, `StoryOverlayView.tsx`, `forum/store.ts`, `JobForm.tsx`, `messages/live.ts`, `VoiceMenu.tsx`, `AddressField.tsx`, `StoryCanvas.tsx`, `signup.tsx`, `call.tsx`, `MapChrome.tsx`, `Emblem.tsx`, `ads/api.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._