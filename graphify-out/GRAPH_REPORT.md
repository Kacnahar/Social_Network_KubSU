# Graph Report - Social_Network_KubSU  (2026-12-06)

## Corpus Check
- 718 files · ~676,673 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6462 nodes · 21422 edges · 242 communities (169 shown, 73 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 645 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `3159260d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- posts/api.ts
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- ShareHost.tsx
- SellForm.tsx
- ChatScreen.tsx
- t
- app.ts
- client.ts
- useSignedIn
- withOwnMonths
- modules/ads/service.ts
- ref_vitest
- useReduceMotion
- posts/service.ts
- src/ads/ads.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- modules/forum/live.ts
- forum/service.ts
- auth.ts
- lib/api.test.ts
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
- ref_zod
- Группа 37
- Группа 38
- Группа 39
- Группа 40
- Группа 41
- ha
- Группа 43
- Группа 44
- Props
- voice.web.ts
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- persona/service.ts
- rooms/api.ts
- Группа 52
- mocks/voice.ts
- ChatComposer.tsx
- forum-topic.tsx
- likes/service.ts
- Группа 57
- ads.ts
- SellForm.tsx
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- lib/push.ts
- math
- build
- request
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
- features/rooms/moderation.ts
- Map3DScreen.tsx
- RentForm.tsx
- commentThreads.ts
- c
- notifications.ts
- build_campus.py
- W
- Scene.tsx
- blocks/service.ts
- useComments
- src/forum/forum.ts
- filters.ts
- JobForm.tsx
- cone
- map3d-osm.mjs
- src/index.ts
- messages/live.ts
- build-addresses.py
- VoiceMenu.tsx
- messages/messages.ts
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- features/forum/forum.ts
- gif/gifs.ts
- createRedisBus
- signupForm.ts
- gifsru.ts
- t
- MapChrome.tsx
- settingsContent.ts
- geo.ts
- scripts
- ads/api.ts
- ads/store.ts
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
- notifications/format.test.ts
- adDetail.ts
- messages/api.ts
- friends/testData.ts
- StoryFlow
- PrivacyBody.tsx
- types.ts
- 3D-карта: какие фото нужны
- stairs
- MediaScreen.tsx
- thread.ts
- korp_l
- Props
- ChatBubble.tsx
- createLiveKitGateway
- scripts
- callRuntimeCallbacks
- SessionContextValue
- FormParts.tsx
- type
- eventsView.ts
- Props
- Shared
- events/service.ts
- design-screen.md
- PostWithCommentsProps
- Props
- Feed
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- Button
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- Options
- StoryEditor.tsx
- ServiceLogo.tsx
- gifsru.ts
- StoryControls.tsx
- RoomControlsProps
- scheduleExample.ts
- Props
- PersonaState
- chain
- Props
- Props
- QuickAction
- Props
- Greeting.tsx
- devSessions.ts
- Props
- weekSchedule.ts
- CircleProps
- NotificationsScreen.tsx
- commentGifs.ts
- CodeFieldProps
- ConfirmDialogProps
- ProfileFormProps
- features/posts/live.ts
- prefs.ts
- LatestSaver
- react-native
- createLatestSaver
- mediaPath
- i18n.test.mjs
- verification.ts
- shared/src/core/errors.ts
- Перед запуском
- AdsListData
- Props
- Props
- ZoomPage
- useLikes
- buildTree
- zoneProps
- store
- CommentListProps
- PostCardProps
- Props
- Props
- PressableAction
- ListProps
- Props
- Props
- Props
- WheelProps
- CatalogTile
- CommentsCardProps
- ProfilePostsProps
- Props
- PageDef
- Stories
- Storage
- ButtonProps
- ItemProps
- PopoverProps
- ProfileBodyProps
- ProfileViewProps
- SegmentedProps
- StepScreenProps

## God Nodes (most connected - your core abstractions)
1. `t()` - 600 edges
2. `useColors()` - 410 edges
3. `ha()` - 234 edges
4. `react-native` - 205 edges
5. `react` - 197 edges
6. `useSignedIn()` - 176 edges
7. `request()` - 151 edges
8. `type` - 149 edges
9. `ja()` - 144 edges
10. `Button()` - 131 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `useFail()`  [INFERRED]
  .claude/agents/app-connector.md → apps/mobile/src/lib/useFail.ts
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

## Communities (242 total, 73 thin omitted)

### Community 0 - "posts/api.ts"
Cohesion: 0.06
Nodes (33): getFeed(), post, FeedPage, mergeFirstPage(), COMMENT_REPLIES_PAGE_SIZE, COMMENT_REPLIES_PREVIEW, CommentRepliesPage, commentRepliesPageSchema (+25 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (77): newPost(), newReportedPost(), DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, ScheduleConfig, VoiceConfig, isBanned() (+69 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.10
Nodes (37): CatalogScreen(), styles, AdRow(), formatAdPrice(), useAdsSearch(), AskGlyph(), BriefcaseGlyph(), ChatGlyph() (+29 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "ShareHost.tsx"
Cohesion: 0.10
Nodes (32): share(), EventSheet(), styles, getConversations(), sendMessage(), loadMore(), fromConversation(), Person (+24 more)

### Community 5 - "SellForm.tsx"
Cohesion: 0.16
Nodes (22): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+14 more)

### Community 6 - "ChatScreen.tsx"
Cohesion: 0.03
Nodes (138): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), tabLabel(), State, styles (+130 more)

### Community 7 - "t"
Cohesion: 0.06
Nodes (58): AdminRoute(), AdminList(), AdminScreen(), LogSection(), PostsSection(), RoomsSection(), Section, SECTIONS (+50 more)

### Community 8 - "app.ts"
Cohesion: 0.03
Nodes (57): AppDeps, buildApp(), errorBody(), VapidConfig, ErrorText, FILE_TOO_LARGE, FILE_TYPE, INTERNAL (+49 more)

### Community 9 - "client.ts"
Cohesion: 0.06
Nodes (37): serverDir, AccountStanding, dateFormat, deleteAccount(), deletePersonaOfAccount(), findPersonaId(), getOrCreatePersonaId(), createInviteCode() (+29 more)

### Community 10 - "useSignedIn"
Cohesion: 0.06
Nodes (59): ComposeScreen(), cancel(), close(), publish(), takePhoto(), Picked, styles, useGuestExit() (+51 more)

### Community 12 - "modules/ads/service.ts"
Cohesion: 0.09
Nodes (45): adContacts, adFavorites, adViews, idParam, listQuerySchema, pageQuerySchema, registerAdsRoutes(), statsQuerySchema (+37 more)

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (76): now, sourceFiles(), loadConfig(), resetCredentialAttempts(), STUDENT, STUDENT, TEACHER, Group (+68 more)

### Community 14 - "useReduceMotion"
Cohesion: 0.04
Nodes (64): ProfileEditScreen(), PhotoViewer(), isMouseEvent(), Thumb(), RoleIcon(), styles, ageOn(), formatDate() (+56 more)

### Community 15 - "posts/service.ts"
Cohesion: 0.06
Nodes (72): isBlockedEitherWay(), notBlockedWith(), unlessBlocked(), userNotFound(), idParam, registerFriendsRoutes(), accountOf(), me() (+64 more)

### Community 16 - "src/ads/ads.ts"
Cohesion: 0.07
Nodes (25): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_PHOTOS_LIMIT, AD_PRICE_LIMIT (+17 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.09
Nodes (34): clamp01(), clampSize(), INK_PALETTE, isLight(), scaledFont(), sliderToValue(), TEST_TRACKS, textBackground() (+26 more)

### Community 20 - "modules/forum/live.ts"
Cohesion: 0.05
Nodes (36): findAdmin(), findProfileId(), BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, viewerOf(), channelOf() (+28 more)

### Community 21 - "forum/service.ts"
Cohesion: 0.05
Nodes (77): hasBlocked(), notBlockedBy(), cleanFileName(), matchesType(), nameForType(), TYPE_EXTENSIONS, notifySafely(), publishForumEvent() (+69 more)

### Community 22 - "auth.ts"
Cohesion: 0.05
Nodes (40): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AccountResponse, accountResponseSchema, AuthPasswordLoginRequest, authPasswordLoginRequestSchema (+32 more)

### Community 23 - "lib/api.test.ts"
Cohesion: 0.20
Nodes (15): fetchHealth(), getPushConfig(), subscribePush(), privacy, profile, unsubscribePush(), base64UrlToBytes(), currentSubscription() (+7 more)

### Community 24 - "VoiceHome.tsx"
Cohesion: 0.07
Nodes (41): LoginScreen(), byCode(), submit(), styles, GENDERS, SignupScreen(), submit(), styles (+33 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (127): Config, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), changePassword(), checkCurrentPassword(), codeAlreadySent() (+119 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.06
Nodes (56): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+48 more)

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
Cohesion: 0.06
Nodes (47): SettingsScreen(), styles, ThemeBody(), line(), MoonGlyph(), styles, SunGlyph(), WelcomeCorner() (+39 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (76): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+68 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.03
Nodes (87): purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), purgeOldNotifications(), removeNotificationsFor(), adPhotos (+79 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "ref_zod"
Cohesion: 0.13
Nodes (17): addAssets(), pickFromGallery(), photoIdsFor(), uploadFile(), deliver(), retry(), uploadCropped(), uploadMedia() (+9 more)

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

### Community 46 - "voice.web.ts"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.09
Nodes (48): asksAudienceIn(), countActive(), emptyFilters(), FILTER_CATEGORIES, FilterCategory, filterCategoryOf(), FilterGroup, groupKey() (+40 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (33): listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS, ALWAYS_ON_NOTIFICATION_TYPES, badRequest() (+25 more)

### Community 50 - "persona/service.ts"
Cohesion: 0.15
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 51 - "rooms/api.ts"
Cohesion: 0.08
Nodes (28): toggleHand(), castBallot(), getPersona(), getRoomState(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins() (+20 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "mocks/voice.ts"
Cohesion: 0.11
Nodes (25): VoiceScreen(), buzz(), VoiceHome(), join(), onMic(), ADJECTIVES, ANCHOR, ANIMALS (+17 more)

### Community 54 - "ChatComposer.tsx"
Cohesion: 0.10
Nodes (33): BubbleAttachments(), DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment, attachmentId() (+25 more)

### Community 55 - "forum-topic.tsx"
Cohesion: 0.12
Nodes (23): ForumTopicScreen(), back(), openFile(), remove(), Scroller, styles, categoryLabel(), isMe() (+15 more)

### Community 56 - "likes/service.ts"
Cohesion: 0.07
Nodes (16): ProfileRef, registerLikesRoutes(), meOf(), Cursor, cursorSchema, decodeCursor(), Found, getMyLike() (+8 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (42): SectionScreen(), AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS, AD_PHOTOS_MAX, AD_PRICE_MAX, AD_SECTIONS (+34 more)

### Community 59 - "SellForm.tsx"
Cohesion: 0.12
Nodes (26): NewAd_sell(), CategorySheet(), back(), choose(), go(), PhotoRow(), categoryLabel(), digitsOf() (+18 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.20
Nodes (8): rememberReply(), build(), DEMO_POST_AUTHOR, demoFields(), make(), minutesAgo(), people, useDemoComments()

### Community 65 - "lib/push.ts"
Cohesion: 0.17
Nodes (21): expo-notifications@~58.1.11, registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), safePushPath() (+13 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "request"
Cohesion: 0.06
Nodes (41): deleteComment(), deletePost(), getPost(), getProfilePosts(), likePost(), reportComment(), reportPost(), author (+33 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.19
Nodes (21): asksAudience(), emptyServiceDraft(), EXPERIENCES, formatServicePrice(), isServiceReady(), isServiceTouched(), Named, onlyOnline() (+13 more)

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
Cohesion: 0.03
Nodes (78): readMedia(), registerMessagesSocket(), Deps, idParam, registerMessagesRoutes(), accountOf(), me(), adVisibleTo() (+70 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.20
Nodes (7): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE

### Community 90 - "features/rooms/moderation.ts"
Cohesion: 0.09
Nodes (25): clockOptions, dayOptions, muteFor(), voteHint(), votesWord(), ActiveVote, activeVoteSchema, AUTOBAN_DAYS (+17 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.10
Nodes (35): NewAd_rent(), AddressField(), styles, Collapsible(), DISTRICTS, DistrictSheet(), Audience, DistrictChoice (+27 more)

### Community 93 - "commentThreads.ts"
Cohesion: 0.20
Nodes (9): ancestorsOf(), MAX_DEPTH, parentOfComment(), parents, REPLIES_SHOWN, TreeNode, visibleReplies(), withoutBlocked() (+1 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications.ts"
Cohesion: 0.08
Nodes (30): getNotifications(), getNotificationSettings(), saveNotificationSettings(), more(), okResponseSchema, expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema (+22 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "blocks/service.ts"
Cohesion: 0.09
Nodes (18): block(), BlockCleanup, canMessage(), cleanups, cursorSchema, decodeCursor(), eitherWay(), listBlocked() (+10 more)

### Community 100 - "useComments"
Cohesion: 0.20
Nodes (15): getCommentReplies(), setCommentLike(), flatten(), merge(), remember(), rootOf(), useComments(), drop() (+7 more)

### Community 101 - "src/forum/forum.ts"
Cohesion: 0.05
Nodes (49): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), getForumTopics() (+41 more)

### Community 102 - "filters.ts"
Cohesion: 0.07
Nodes (45): AdData, ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, adComparablePrice(), adDistrict() (+37 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.13
Nodes (28): cardPrice(), EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX (+20 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "src/index.ts"
Cohesion: 0.02
Nodes (99): getFriendRequests(), getFriends(), getMentionable(), getProfileFriends(), getMyLike(), likedContext(), likedHref(), now (+91 more)

### Community 107 - "messages/live.ts"
Cohesion: 0.15
Nodes (21): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+13 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.08
Nodes (34): Round(), styles, styles, createStyles(), Orb(), OrbProps, useLoop(), RoomEntry() (+26 more)

### Community 110 - "messages/messages.ts"
Cohesion: 0.06
Nodes (29): attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent, CONVERSATIONS_PAGE_SIZE, DeleteMessageRequest, EditMessageRequest (+21 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.15
Nodes (22): AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet, KnownDistrict (+14 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.09
Nodes (18): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+10 more)

### Community 114 - "features/forum/forum.ts"
Cohesion: 0.09
Nodes (28): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, participantsLine(), sameDay(), countdown() (+20 more)

### Community 115 - "gif/gifs.ts"
Cohesion: 0.12
Nodes (17): fetchGifs(), loadMore(), onScroll(), appendGifs(), fromServerGif(), searchTestGifs(), ShownGif, splitColumns() (+9 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signupForm.ts"
Cohesion: 0.06
Nodes (43): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), SIGNUP_STEPS (+35 more)

### Community 118 - "gifsru.ts"
Cohesion: 0.13
Nodes (9): GifCache, MemoryGifCache, PerAccountLimiter, GifProvider, GifsDeps, FakeGifs, GifsPage, gifsSearchQuerySchema (+1 more)

### Community 119 - "t"
Cohesion: 0.04
Nodes (89): MyAdsRoute(), run(), create(), FriendsOfScreen(), action(), add(), setFriendship(), run() (+81 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "settingsContent.ts"
Cohesion: 0.05
Nodes (45): line(), OrbitIcon(), OrbitIconName, AboutBody(), share(), SocialsPage(), styles, openLink() (+37 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/api.ts"
Cohesion: 0.08
Nodes (30): AdFilters, AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds(), getAdStats() (+22 more)

### Community 125 - "ads/store.ts"
Cohesion: 0.10
Nodes (22): FavoritesRoute(), getFavorites(), getMyAds(), EMPTY, emptyFiltersForSearch, known, listeners, ListState (+14 more)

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
Cohesion: 0.08
Nodes (26): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+18 more)

### Community 135 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 136 - "notifications/format.test.ts"
Cohesion: 0.33
Nodes (6): ACTIONS, notificationParts(), notificationText(), anna, NotificationItem, NotificationType

### Community 137 - "adDetail.ts"
Cohesion: 0.09
Nodes (27): AdType, AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+19 more)

### Community 138 - "messages/api.ts"
Cohesion: 0.08
Nodes (25): deleteMessage(), editMessage(), getMedia(), getMessages(), page(), reactToMessage(), confirmDelete(), loadOlder() (+17 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "StoryFlow"
Cohesion: 0.43
Nodes (6): createStory(), StoryFlow(), done(), publishPhoto(), publishText(), VideoNotice()

### Community 141 - "PrivacyBody.tsx"
Cohesion: 0.05
Nodes (82): ItemBody(), MicButton(), MicIcon(), styles, ParticipantList(), Props, SpeakingRing(), styles (+74 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "MediaScreen.tsx"
Cohesion: 0.08
Nodes (35): AdStatsRoute(), AdStatsData, AdStatsDay, AdStatsScreen(), AdStatsTotals, PERIODS, StatsPeriod, styles (+27 more)

### Community 146 - "thread.ts"
Cohesion: 0.14
Nodes (15): adTypeOf(), askDelete(), scrollToEnd(), send(), buildThread(), together(), ChatMessage, listTime() (+7 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 149 - "ChatBubble.tsx"
Cohesion: 0.19
Nodes (14): blockedMessage(), replyPreview(), timeLabel(), ChatBubble(), react(), styles, LIKE_REACTION, REACTIONS (+6 more)

### Community 151 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "FormParts.tsx"
Cohesion: 0.10
Nodes (32): NewAd_job(), NewAd_service(), NewTopicScreen(), toggleChoice(), FIELD_HEIGHT, FloatingField(), Props, styles (+24 more)

### Community 155 - "type"
Cohesion: 0.04
Nodes (86): CommentsDemoScreen(), styles, PostWithComments(), searchable(), SearchScreen(), loadMore(), note(), State (+78 more)

### Community 156 - "eventsView.ts"
Cohesion: 0.05
Nodes (51): attendEvent(), getEvents(), unattendEvent(), cache, chunk(), crc32(), crcTable, testPhoto() (+43 more)

### Community 159 - "events/service.ts"
Cohesion: 0.18
Nodes (15): idParam, registerEventsRoutes(), accountOf(), createEvent(), deleteEvent(), EventRow, getEvent(), hourAt() (+7 more)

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

### Community 169 - "Button"
Cohesion: 0.04
Nodes (95): AdScreen(), EventsScreen(), styles, GROUPS, ScheduleScreen(), styles, ListSection(), styles (+87 more)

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

### Community 176 - "StoryEditor.tsx"
Cohesion: 0.09
Nodes (28): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Brush, BRUSH_LABEL, BRUSHES, Props, styles, BrushGlyph() (+20 more)

### Community 177 - "ServiceLogo.tsx"
Cohesion: 0.16
Nodes (12): FACULTIES, Faculty, filterFaculties(), shortFaculty(), HOSTS, LinkService, MAX_LINKS, SERVICE_LABEL (+4 more)

### Community 178 - "gifsru.ts"
Cohesion: 0.22
Nodes (12): createGifsRuProvider(), call(), load(), login(), tokenOf(), imageOnly(), MediaObject, parseGifsRuPage() (+4 more)

### Community 179 - "StoryControls.tsx"
Cohesion: 0.20
Nodes (13): react-native-gesture-handler@~3.3.0, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles (+5 more)

### Community 181 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 190 - "Greeting.tsx"
Cohesion: 0.22
Nodes (9): WeatherGlyph(), Greeting(), styles, firstNameOf(), greetingFor(), formatTemp(), TEST_WEATHER, Weather (+1 more)

### Community 191 - "devSessions.ts"
Cohesion: 0.12
Nodes (26): expo-secure-store@~58.0.3, devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record, seedTestContent() (+18 more)

### Community 193 - "weekSchedule.ts"
Cohesion: 0.27
Nodes (8): DayGroup, dayLabel(), dayOptions, daysBetween(), formatClock(), groupSlotsByDay(), startOfDay(), now

### Community 195 - "NotificationsScreen.tsx"
Cohesion: 0.06
Nodes (39): NotificationsRoute(), FeedScreen(), styles, FeedList(), FeedListProps, styles, FeedState, useFeed() (+31 more)

### Community 196 - "commentGifs.ts"
Cohesion: 0.29
Nodes (9): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+1 more)

### Community 200 - "features/posts/live.ts"
Cohesion: 0.24
Nodes (7): commentsLiveUrl(), FINAL_CLOSE_CODES, parseLiveEvent(), useCommentEvents(), API_URL, CommentLiveEvent, commentLiveEventSchema

### Community 201 - "prefs.ts"
Cohesion: 0.36
Nodes (9): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe() (+1 more)

### Community 203 - "react-native"
Cohesion: 0.05
Nodes (76): CHOICES, NewAdChooser(), styles, ForumScreen(), openSection(), ForumSectionScreen(), styles, styles (+68 more)

### Community 204 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 205 - "mediaPath"
Cohesion: 0.29
Nodes (10): blockSidesOf(), loadAuthors(), canMessageAuthors(), listAds(), listFavorites(), parseDetails(), toAds(), attachmentsOf() (+2 more)

### Community 206 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 207 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 208 - "shared/src/core/errors.ts"
Cohesion: 0.25
Nodes (6): ERROR_CODES, ErrorCode, ErrorParams, errorParamsSchema, ErrorResponse, errorResponseSchema

### Community 209 - "Перед запуском"
Cohesion: 0.18
Nodes (10): Автопроверка на GitHub перед слиянием, Выключить всё «для разработки», Живые события личных сообщений — задать `REDIS_URL`, Индексы в базе для профиля и постов — сделано, Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Ограничить загрузку фото, Перед запуском (+2 more)

### Community 210 - "AdsListData"
Cohesion: 0.19
Nodes (3): AdRowProps, AdsListData, Options

### Community 213 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 214 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 215 - "buildTree"
Cohesion: 0.47
Nodes (6): buildTree(), own(), parentNode(), setDepth(), setMissing(), trueDepth()

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2021 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **73 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `FullCatalogHome.tsx`, `ShareHost.tsx`, `SellForm.tsx`, `ChatScreen.tsx`, `t`, `notifications/format.test.ts`, `adDetail.ts`, `useSignedIn`, `messages/api.ts`, `StoryCamera.tsx`, `PrivacyBody.tsx`, `useReduceMotion`, `StoryEditor`, `StoryFlow`, `MediaScreen.tsx`, `thread.ts`, `StoryOverlayView.tsx`, `ChatBubble.tsx`, `lib/api.test.ts`, `VoiceHome.tsx`, `FormParts.tsx`, `type`, `eventsView.ts`, `i18n/index.ts`, `ref_zod`, `Button`, `TabBar.tsx`, `voice.web.ts`, `FilterSheet.tsx`, `StoryEditor.tsx`, `ServiceLogo.tsx`, `rooms/api.ts`, `StoryControls.tsx`, `mocks/voice.ts`, `ChatComposer.tsx`, `forum-topic.tsx`, `ads.ts`, `SellForm.tsx`, `Greeting.tsx`, `lib/push.ts`, `weekSchedule.ts`, `NotificationsScreen.tsx`, `request`, `react-native`, `JobForm.tsx`, `ma`, `ZoomPage`, `AvatarCropper.tsx`, `sort.ts`, `features/rooms/moderation.ts`, `RentForm.tsx`, `c`, `src/forum/forum.ts`, `JobForm.tsx`, `src/index.ts`, `VoiceMenu.tsx`, `features/forum/forum.ts`, `gif/gifs.ts`, `signupForm.ts`, `settingsContent.ts`, `ads/api.ts`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `posts/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05697278911564626 - nodes in this community are weakly interconnected._
- **Why does `useColors()` connect `PrivacyBody.tsx` to `FullCatalogHome.tsx`, `ShareHost.tsx`, `SellForm.tsx`, `ChatScreen.tsx`, `t`, `useSignedIn`, `useReduceMotion`, `MediaScreen.tsx`, `ChatBubble.tsx`, `VoiceHome.tsx`, `FormParts.tsx`, `type`, `i18n/index.ts`, `Button`, `TabBar.tsx`, `FilterSheet.tsx`, `ServiceLogo.tsx`, `rooms/api.ts`, `mocks/voice.ts`, `ChatComposer.tsx`, `forum-topic.tsx`, `SellForm.tsx`, `Greeting.tsx`, `NotificationsScreen.tsx`, `react-native`, `Map3DScreen.tsx`, `RentForm.tsx`, `VoiceMenu.tsx`, `signupForm.ts`, `t`, `MapChrome.tsx`, `settingsContent.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._