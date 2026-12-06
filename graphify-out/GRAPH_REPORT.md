# Graph Report - Social_Network_KubSU  (2026-12-06)

## Corpus Check
- 684 files · ~601,315 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6080 nodes · 20289 edges · 215 communities (163 shown, 52 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 626 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `28a477c7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useSignedIn
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- messages/api.ts
- FormParts.tsx
- ChatComposer.tsx
- posts/api.test.ts
- PrivacyBody.tsx
- events/service.ts
- t
- messages/service.ts
- i18n.test.mjs
- src/index.ts
- t
- client.ts
- profile/service.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- posts/service.ts
- posts/api.ts
- modules/ads/service.ts
- request
- app.ts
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
- rooms/api.ts
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- NotificationsButton.tsx
- Группа 52
- mocks/voice.ts
- stories/stories.ts
- ChatBubble.tsx
- live.ts
- Группа 57
- ads.ts
- src/ads/ads.ts
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- StoryEditor
- math
- build
- features/forum/forum.ts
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
- filters.ts
- resources.ts
- draco_decoder.js
- attachments.ts
- ads/api.ts
- Map3DScreen.tsx
- RentForm.tsx
- StoryFlow
- c
- ForumTopicScreen
- build_campus.py
- W
- Scene.tsx
- admin/api.ts
- editAd.ts
- forum/store.ts
- MessageBubble.tsx
- JobForm.tsx
- cone
- map3d-osm.mjs
- notifications.ts
- ChatScreen
- build-addresses.py
- ChatListScreen
- BirthDatePicker
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- dateFormat
- createLatestSaver
- createRedisBus
- signupForm.ts
- thread.ts
- prefs.ts
- MapChrome.tsx
- notifySafely
- geo.ts
- scripts
- adDetail.test.ts
- events/api.ts
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- @electric-sql/pglite
- @types/node@^22.0.0
- StoryEditor.tsx
- profileCache.ts
- persona/service.ts
- MediaScreen.tsx
- ServiceLogo.tsx
- friends/testData.ts
- registration.ts
- Emblem.tsx
- types.ts
- 3D-карта: какие фото нужны
- stairs
- filters.test.ts
- nicknameStore.ts
- korp_l
- compose.tsx
- birth.ts
- sell.ts
- Post
- callRuntimeCallbacks
- SessionContextValue
- useLikes
- push.web.ts
- Props
- Props
- Shared
- blocks/service.ts
- design-screen.md
- Props
- Props
- verification.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- useColors
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- ChatScreen.tsx
- design-fixer-small.md
- VoiceMenu.tsx
- createLiveKitGateway
- scripts
- ZoomPage
- PersonaState
- PostWithCommentsProps
- Button
- Options
- zoneProps
- Props
- RoomControlsProps
- TabBar.tsx
- devSessions.ts
- sortAdsData
- Scroller
- useReduceMotion
- chain
- Props
- QuickAction
- Props
- CommentListProps
- scheduleExample.ts
- PostCardProps
- Feed
- Props
- StoryCamera.tsx
- Props
- Props
- Перед запуском
- VoiceMic.tsx
- Props
- Props
- LatestSaver
- features/rooms/moderation.ts
- CircleProps
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- ProfileFormProps

## God Nodes (most connected - your core abstractions)
1. `t()` - 574 edges
2. `useColors()` - 395 edges
3. `ha()` - 234 edges
4. `react-native` - 198 edges
5. `react` - 190 edges
6. `useSignedIn()` - 170 edges
7. `ja()` - 144 edges
8. `type` - 144 edges
9. `request()` - 141 edges
10. `Button()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts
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

## Communities (215 total, 52 thin omitted)

### Community 0 - "useSignedIn"
Cohesion: 0.05
Nodes (70): CHOICES, NewAdChooser(), styles, EventsScreen(), styles, ForumScreen(), openSection(), ForumSectionScreen() (+62 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (62): personaLinks, personas, roomParticipations, roomPersonalMutes, roomReports, rooms, roomSanctions, roomVoteBallots (+54 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.07
Nodes (48): CatalogScreen(), styles, AdRow(), useAdsSearch(), AskGlyph(), BriefcaseGlyph(), ChatGlyph(), HomeGlyph() (+40 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/api.ts"
Cohesion: 0.07
Nodes (19): deleteMessage(), editMessage(), reactToMessage(), confirmDelete(), react(), saveEdit(), API_URL, UPLOAD_TIMEOUT_MS (+11 more)

### Community 5 - "FormParts.tsx"
Cohesion: 0.09
Nodes (52): NewAd_job(), NewAd_sell(), NewAd_service(), NewTopicScreen(), CategorySheet(), back(), choose(), go() (+44 more)

### Community 6 - "ChatComposer.tsx"
Cohesion: 0.09
Nodes (20): attachmentId(), PaperclipIcon(), ChatComposer(), add(), pickFiles(), pickPhotos(), Draft, DraftAttachment (+12 more)

### Community 7 - "posts/api.test.ts"
Cohesion: 0.10
Nodes (19): deleteComment(), deletePost(), getPost(), getProfilePosts(), likePost(), reportComment(), reportPost(), author (+11 more)

### Community 8 - "PrivacyBody.tsx"
Cohesion: 0.03
Nodes (119): openSeller(), getBlocked(), unblockUser(), openQuote(), report(), AboutBody(), share(), DocPage() (+111 more)

### Community 9 - "events/service.ts"
Cohesion: 0.05
Nodes (53): whoIs(), findAdmin(), notAdmin(), requireAdmin(), findProfileId(), purgeUnusedMedia(), viewerOf(), idParam (+45 more)

### Community 10 - "t"
Cohesion: 0.04
Nodes (65): JoinState, Room(), RoomFrame(), RoomNote(), styles, submit(), rules(), VoiceSettingsScreen() (+57 more)

### Community 11 - "messages/service.ts"
Cohesion: 0.03
Nodes (114): authenticate(), touchLastSeen(), readMedia(), BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket() (+106 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "src/index.ts"
Cohesion: 0.03
Nodes (101): now, newPost(), newReportedPost(), sourceFiles(), loadConfig(), ScheduleConfig, resetCredentialAttempts(), STUDENT (+93 more)

### Community 14 - "t"
Cohesion: 0.05
Nodes (71): useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), RoleIcon(), styles, copyLink(), COURSES, EditProfile() (+63 more)

### Community 15 - "client.ts"
Cohesion: 0.03
Nodes (54): serverDir, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, VapidConfig, VoiceConfig, isBanned(), DEV_PEOPLE (+46 more)

### Community 16 - "profile/service.ts"
Cohesion: 0.05
Nodes (58): AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), hasBlocked(), unauthorized() (+50 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.07
Nodes (45): clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles, VerticalSlider() (+37 more)

### Community 20 - "posts/service.ts"
Cohesion: 0.12
Nodes (39): canMessage(), eitherWay(), isBlockedEitherWay(), unlessBlocked(), canSeeContent(), visibleAuthor(), loadAuthors(), registerPostsRoutes() (+31 more)

### Community 21 - "posts/api.ts"
Cohesion: 0.06
Nodes (29): getFeed(), post, cursorQuery, idParam, PostsDeps, Comment, COMMENTS_PAGE_SIZE, commentSchema (+21 more)

### Community 22 - "modules/ads/service.ts"
Cohesion: 0.07
Nodes (23): acceptsStrangers(), AD_LIST_LIMIT_MAX, adNotFound(), AdRow, adRow(), canMessageAuthors(), checkPhotos(), columnsOf() (+15 more)

### Community 23 - "request"
Cohesion: 0.08
Nodes (30): getFriendRequests(), getFriends(), getProfileFriends(), getProfileReplies(), setCommentLike(), loadMore(), changePassword(), finishPasswordSetup() (+22 more)

### Community 24 - "app.ts"
Cohesion: 0.06
Nodes (45): getMyLike(), AppDeps, buildApp(), errorBody(), ProfileRef, postComments, cursorQuery, registerFeedRoutes() (+37 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (109): Config, changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup(), getOwnEmail() (+101 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.11
Nodes (36): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), ReportParams, statusQuery, StatusQuery (+28 more)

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
Nodes (77): FriendsOfScreen(), action(), add(), setFriendship(), SettingsScreen(), styles, GUEST_ITEMS, ItemBody() (+69 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (69): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+61 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.09
Nodes (39): deleteAccount(), purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications() (+31 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.06
Nodes (37): getForumTopics(), blockSidesOf(), notBlockedBy(), idParam, count, createTopic(), getThread(), HIDDEN_LIKES (+29 more)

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

### Community 45 - "rooms/api.ts"
Cohesion: 0.13
Nodes (16): castBallot(), getPersona(), getRoomState(), getSlots(), joinRoom(), leaveRoom(), reportToAdmins(), setNickname() (+8 more)

### Community 46 - "Группа 46"
Cohesion: 0.20
Nodes (8): listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call, CallParticipant, CallStatus

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.15
Nodes (30): asksAudienceIn(), countActive(), emptyFilters(), FilterCategory, filterCategoryOf(), FilterGroup, groupKey(), groupLeaves() (+22 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.05
Nodes (84): notBlockedWith(), idParam, registerFriendsRoutes(), accountOf(), me(), allows(), areFriends(), befriend() (+76 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.07
Nodes (35): cache, chunk(), crc32(), crcTable, testPhoto(), testPhotos(), u32(), zlibStored() (+27 more)

### Community 51 - "NotificationsButton.tsx"
Cohesion: 0.14
Nodes (20): NotificationsRoute(), getNotifications(), getUnreadCount(), markNotificationsRead(), NotificationRow, styles, BellLine(), NotificationsButton() (+12 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "mocks/voice.ts"
Cohesion: 0.11
Nodes (29): VoiceScreen(), NickEditor(), useNow(), buzz(), styles, VoiceHome(), join(), onMic() (+21 more)

### Community 54 - "stories/stories.ts"
Cohesion: 0.05
Nodes (38): deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, pickGif(), remove() (+30 more)

### Community 55 - "ChatBubble.tsx"
Cohesion: 0.15
Nodes (22): PhotoViewer(), BubbleAttachments(), attachmentsPreview(), blockedMessage(), buildChat(), ChatItem, dayLabel(), dayStart() (+14 more)

### Community 56 - "live.ts"
Cohesion: 0.10
Nodes (21): socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners, presence (+13 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (46): SectionScreen(), AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS, AD_PHOTOS_MAX, AD_PRICE_MAX, AD_SECTIONS (+38 more)

### Community 59 - "src/ads/ads.ts"
Cohesion: 0.05
Nodes (35): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_LIFETIME_DAYS, AD_PAGE_SIZE (+27 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.06
Nodes (40): Gif, searchTestGifs(), splitColumns(), TEST_GIFS, test(), fetchGifs(), GIPHY_KEY, GiphyImage (+32 more)

### Community 65 - "StoryEditor"
Cohesion: 0.15
Nodes (17): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+9 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "features/forum/forum.ts"
Cohesion: 0.12
Nodes (20): ForumRole, hasNew(), heat(), LIKE_REACTION, listeners, myReactions, popularToday(), ReactionChip (+12 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.09
Nodes (34): FILTER_CATEGORIES, TIME_TO_UNI_FILTERS, AUDIENCE_OPTIONS, DISTRICT_GROUPS, EXPERIENCE_OPTIONS, SCHEDULE_OPTIONS, styles, TIME_OPTIONS (+26 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "filters.ts"
Cohesion: 0.13
Nodes (25): ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, adComparablePrice(), adDistrict(), asksAudienceIn() (+17 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "attachments.ts"
Cohesion: 0.20
Nodes (19): DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment, ATTACHMENTS_MAX, EXT (+11 more)

### Community 90 - "ads/api.ts"
Cohesion: 0.09
Nodes (29): AdFilters, AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds(), listPath() (+21 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.08
Nodes (50): NewAd_rent(), AdType, AdView, buildAdView(), filled(), label(), labels(), money() (+42 more)

### Community 93 - "StoryFlow"
Cohesion: 0.43
Nodes (6): createStory(), StoryFlow(), done(), publishPhoto(), publishText(), VideoNotice()

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "ForumTopicScreen"
Cohesion: 0.17
Nodes (15): ForumTopicScreen(), back(), remove(), send(), categoryLabel(), isMe(), isSolved(), Topic (+7 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 99 - "admin/api.ts"
Cohesion: 0.07
Nodes (34): banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports(), listRoomReports() (+26 more)

### Community 100 - "editAd.ts"
Cohesion: 0.17
Nodes (21): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+13 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.08
Nodes (27): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), setForumBest(), setForumMessageLike(), setForumTopicLike() (+19 more)

### Community 102 - "MessageBubble.tsx"
Cohesion: 0.19
Nodes (17): AttachmentsBlock(), GifBlock(), useMessagesUnread(), MessageBubble(), styles, ChecksIcon(), CopyIcon(), FileIcon() (+9 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.09
Nodes (30): cardPrice(), Employment, EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched() (+22 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "notifications.ts"
Cohesion: 0.05
Nodes (54): expo-notifications@~58.1.11, getNotificationSettings(), registerPushDevice(), removePushDevice(), saveNotificationSettings(), key(), readDevice(), sessionMark() (+46 more)

### Community 107 - "ChatScreen"
Cohesion: 0.13
Nodes (18): ChatRoute(), getMessages(), markRead(), uploadFile(), ChatRow(), ChatScreen(), deliver(), loadOlder() (+10 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "ChatListScreen"
Cohesion: 0.17
Nodes (15): MessagesScreen(), clearHistory(), getConversations(), getUnread(), page(), setMuted(), ChatListScreen(), confirmDelete() (+7 more)

### Community 110 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.13
Nodes (25): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+17 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.09
Nodes (18): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+10 more)

### Community 114 - "dateFormat"
Cohesion: 0.07
Nodes (39): ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), logSubline(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+31 more)

### Community 115 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signupForm.ts"
Cohesion: 0.13
Nodes (18): displayNameOf(), emptySignupValues, Gender, MIN_AGE, nameError(), SignupErrors, SignupField, TEACHER_ID_MAX (+10 more)

### Community 118 - "thread.ts"
Cohesion: 0.18
Nodes (11): askDelete(), buildThread(), together(), ChatMessage, listTime(), messageKey(), sameDay(), SERIES_MINUTES (+3 more)

### Community 119 - "prefs.ts"
Cohesion: 0.33
Nodes (8): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe()

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "notifySafely"
Cohesion: 0.32
Nodes (15): notifySafely(), registerForumRoutes(), accountOf(), addMessage(), deleteMessage(), deleteTopic(), messageHidden(), messageNotFound() (+7 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "adDetail.test.ts"
Cohesion: 0.25
Nodes (8): ads, now, typeOfAd(), author(), base, fixtureAds(), hoursAgo(), photos()

### Community 125 - "events/api.ts"
Cohesion: 0.14
Nodes (9): attendEvent(), getEvents(), unattendEvent(), toggle(), EventCategory, EventResponse, eventResponseSchema, EventsResponse (+1 more)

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

### Community 134 - "StoryEditor.tsx"
Cohesion: 0.09
Nodes (27): react-native-reanimated@4.7.1, react-native-svg@15.16.0, getMentionable(), Brush, BRUSH_LABEL, BRUSHES, Props, styles (+19 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.23
Nodes (11): DateParts, DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit(), listeners (+3 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.15
Nodes (14): changeAvailableAt(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS, NICKNAME_MAX_LENGTH (+6 more)

### Community 137 - "MediaScreen.tsx"
Cohesion: 0.11
Nodes (18): MediaRoute(), getConversation(), getMedia(), photoUri(), toAttachments(), openPhoto(), dm, domainOf() (+10 more)

### Community 138 - "ServiceLogo.tsx"
Cohesion: 0.16
Nodes (12): FACULTIES, Faculty, filterFaculties(), shortFaculty(), HOSTS, LinkService, MAX_LINKS, SERVICE_LABEL (+4 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "registration.ts"
Cohesion: 0.25
Nodes (7): SIGNUP_STEPS, SignupRole, toSignup(), SignupValues, fromIsoDate(), toIsoDate(), Signup

### Community 141 - "Emblem.tsx"
Cohesion: 0.13
Nodes (16): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Frame, OrbitDot(), OrbitDotProps (+8 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "filters.test.ts"
Cohesion: 0.14
Nodes (16): AdData, AdFiltersData, adFiltersSchema, emptyAdFilters(), fold(), matchesAdQuery(), selectFilterCategory(), ad() (+8 more)

### Community 146 - "nicknameStore.ts"
Cohesion: 0.25
Nodes (7): expo-secure-store@~58.0.3, current, emit(), listeners, setNickname(), subscribe(), expo-secure-store

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "compose.tsx"
Cohesion: 0.09
Nodes (27): ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), publish(), takePhoto(), Picked (+19 more)

### Community 149 - "birth.ts"
Cohesion: 0.42
Nodes (7): ageOn(), formatDate(), ageLabel(), BIRTH_OLDEST_YEAR, birthError(), birthLine(), today

### Community 150 - "sell.ts"
Cohesion: 0.09
Nodes (19): Drag, isMouseEvent(), PhotoRow(), photoTouch, styles, Thumb(), ITEM_CATEGORIES, ITEM_CONDITIONS (+11 more)

### Community 151 - "Post"
Cohesion: 0.36
Nodes (3): FeedPage, mergeFirstPage(), Post

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 155 - "push.web.ts"
Cohesion: 0.20
Nodes (15): fetchHealth(), getPushConfig(), subscribePush(), privacy, profile, unsubscribePush(), base64UrlToBytes(), currentSubscription() (+7 more)

### Community 159 - "blocks/service.ts"
Cohesion: 0.04
Nodes (66): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+58 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 163 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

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

### Community 169 - "useColors"
Cohesion: 0.03
Nodes (127): GROUPS, ScheduleScreen(), styles, styles, CommentsDemoScreen(), styles, State, styles (+119 more)

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "Перевод интерфейса"
Cohesion: 0.50
Nodes (3): Перевод интерфейса, Проверка, Тексты

### Community 173 - "ChatScreen.tsx"
Cohesion: 0.06
Nodes (48): searchable(), SearchScreen(), loadMore(), note(), share(), sendMessage(), State, styles (+40 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "VoiceMenu.tsx"
Cohesion: 0.12
Nodes (24): createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles, describeRooms() (+16 more)

### Community 177 - "scripts"
Cohesion: 0.12
Nodes (16): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, scripts (+8 more)

### Community 178 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 183 - "Button"
Cohesion: 0.05
Nodes (80): AdScreen(), AdminRoute(), Navigation(), RootLayout(), ThemedStatusBar(), PostScreen(), NicknameGate(), RoomScreen() (+72 more)

### Community 190 - "TabBar.tsx"
Cohesion: 0.07
Nodes (32): TabsLayout(), unstable_settings, TAB_BAR, TabBarSpaceProvider(), CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+24 more)

### Community 191 - "devSessions.ts"
Cohesion: 0.17
Nodes (20): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record, seedTestContent(), Store (+12 more)

### Community 192 - "sortAdsData"
Cohesion: 0.83
Nodes (4): sortAdsData(), byDate(), byPrice(), byTitle()

### Community 195 - "useReduceMotion"
Cohesion: 0.03
Nodes (149): styles, FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), tabLabel(), Placeholder() (+141 more)

### Community 201 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 205 - "StoryCamera.tsx"
Cohesion: 0.08
Nodes (26): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+18 more)

### Community 209 - "Перед запуском"
Cohesion: 0.33
Nodes (5): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Номер миграции объявлений, Перед запуском, Фильтры объявлений — перенести в запрос к базе

### Community 210 - "VoiceMic.tsx"
Cohesion: 0.28
Nodes (5): heartbeat(), Props, Ripple(), styles, VoiceMic()

### Community 214 - "features/rooms/moderation.ts"
Cohesion: 0.08
Nodes (27): clockOptions, dayOptions, muteFor(), voteHint(), votesWord(), ActiveVote, activeVoteSchema, AUTOBAN_DAYS (+19 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1847 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `useSignedIn`, `FullCatalogHome.tsx`, `messages/api.ts`, `FormParts.tsx`, `ChatComposer.tsx`, `StoryEditor.tsx`, `PrivacyBody.tsx`, `MediaScreen.tsx`, `ServiceLogo.tsx`, `Emblem.tsx`, `t`, `StoryOverlayView.tsx`, `compose.tsx`, `birth.ts`, `sell.ts`, `request`, `push.web.ts`, `i18n/index.ts`, `useColors`, `ChatScreen.tsx`, `Группа 46`, `FilterSheet.tsx`, `VoiceMenu.tsx`, `ZoomPage`, `eventsView.ts`, `NotificationsButton.tsx`, `mocks/voice.ts`, `stories/stories.ts`, `Button`, `ChatBubble.tsx`, `ads.ts`, `demoComments.ts`, `TabBar.tsx`, `StoryEditor`, `useReduceMotion`, `features/forum/forum.ts`, `StoryCamera.tsx`, `JobForm.tsx`, `ma`, `VoiceMic.tsx`, `AvatarCropper.tsx`, `features/rooms/moderation.ts`, `attachments.ts`, `RentForm.tsx`, `StoryFlow`, `c`, `ForumTopicScreen`, `editAd.ts`, `forum/store.ts`, `MessageBubble.tsx`, `JobForm.tsx`, `notifications.ts`, `ChatScreen`, `ChatListScreen`, `BirthDatePicker`, `AddressField.tsx`, `dateFormat`, `signupForm.ts`, `thread.ts`?**
  _High betweenness centrality (0.207) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useSignedIn` be split into smaller, more focused modules?**
  _Cohesion score 0.048286604361370715 - nodes in this community are weakly interconnected._
- **Why does `useColors()` connect `useColors` to `useSignedIn`, `FullCatalogHome.tsx`, `FormParts.tsx`, `ChatComposer.tsx`, `PrivacyBody.tsx`, `MediaScreen.tsx`, `t`, `ServiceLogo.tsx`, `Emblem.tsx`, `t`, `compose.tsx`, `sell.ts`, `i18n/index.ts`, `ChatScreen.tsx`, `FilterSheet.tsx`, `VoiceMenu.tsx`, `NotificationsButton.tsx`, `mocks/voice.ts`, `ChatBubble.tsx`, `Button`, `TabBar.tsx`, `useReduceMotion`, `JobForm.tsx`, `VoiceMic.tsx`, `attachments.ts`, `Map3DScreen.tsx`, `ForumTopicScreen`, `editAd.ts`, `MessageBubble.tsx`, `ChatScreen`, `ChatListScreen`, `BirthDatePicker`, `AddressField.tsx`, `MapChrome.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._