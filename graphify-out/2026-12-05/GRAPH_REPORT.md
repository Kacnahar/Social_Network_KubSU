# Graph Report - Social_Network_KubSU  (2026-12-04)

## Corpus Check
- 673 files · ~583,669 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 5730 nodes · 19489 edges · 180 communities (152 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 615 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `c9daca76`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- BlockedBody.tsx
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- messages/messages.ts
- SellForm.tsx
- icons.tsx
- posts/api.test.ts
- NotificationsBody.tsx
- client.ts
- call.tsx
- messages/service.ts
- i18n.test.mjs
- src/index.ts
- t
- push/service.ts
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- realtime.ts
- posts/service.ts
- AccountPages.tsx
- request
- blocks/service.ts
- core/routes.ts
- Документы: три личности и качество
- admin/service.ts
- devDependencies
- Настройки TypeScript
- Группа 30
- react-native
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
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- NotificationsScreen.tsx
- Группа 52
- VoiceHome.tsx
- isBlockedEitherWay
- PhotoRow.tsx
- live.ts
- Группа 57
- ads.ts
- ad/new.tsx
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- schema/messages.ts
- math
- build
- forum-topic.tsx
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
- registerMessagesRoutes
- resources.ts
- draco_decoder.js
- Comments.tsx
- devDependencies
- Map3DScreen.tsx
- RentForm.tsx
- AdminScreen.tsx
- c
- notifications/format.test.ts
- build_campus.py
- W
- Scene.tsx
- nicknameStore.ts
- react-native-svg
- forum/store.ts
- rooms/friends.tsx
- JobForm.tsx
- cone
- map3d-osm.mjs
- notifications.ts
- ChatScreen.tsx
- build-addresses.py
- react
- useColors
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- AttachmentParts.tsx
- PrivacyBody.tsx
- createRedisBus
- signup.tsx
- birth.ts
- TranslateBody.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/store.ts
- uploadMessageFile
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
- friends/testData.ts
- HelpBody.tsx
- types.ts
- 3D-карта: какие фото нужны
- stairs
- korp_l
- i18n/index.ts
- callRuntimeCallbacks
- SessionContextValue
- Db
- Props
- Shared
- ref_zod
- design-screen.md
- Props
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- theme.ts
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- t
- registration.ts
- useSignedIn
- EventCover.ts
- ReportDialog.tsx
- devSessions.ts
- LikedScreen.tsx
- [section].tsx
- Feed
- Props
- security-reviewer.md
- Перед запуском
- Props
- Props
- Button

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
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `useFail()`  [INFERRED]
  .claude/agents/app-connector.md → apps/mobile/src/lib/useFail.ts
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (180 total, 28 thin omitted)

### Community 0 - "BlockedBody.tsx"
Cohesion: 0.11
Nodes (23): NewStoryScreen(), blockUser(), getBlocked(), unblockUser(), BlockedBody(), loadMore(), unblock(), Row() (+15 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.05
Nodes (65): roomParticipations, roomPersonalMutes, closeFinishedRooms(), joinSlot(), leaveRoom(), pickRoom(), Room, RoomDeps (+57 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.05
Nodes (59): CatalogScreen(), styles, AdRow(), AdRowProps, styles, filterByCategory(), formatAdPrice(), useAds() (+51 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/messages.ts"
Cohesion: 0.05
Nodes (52): Deps, idParam, attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent, CONVERSATIONS_PAGE_SIZE (+44 more)

### Community 5 - "SellForm.tsx"
Cohesion: 0.07
Nodes (46): NewAd_sell(), AddressField(), styles, CategorySheet(), back(), choose(), go(), Group (+38 more)

### Community 6 - "icons.tsx"
Cohesion: 0.05
Nodes (61): adsCountText(), sinceText(), AdPhoto(), SectionIcon(), styles, messengerLink(), phoneDigitsOf(), tel() (+53 more)

### Community 7 - "posts/api.test.ts"
Cohesion: 0.09
Nodes (26): addComment(), createPost(), deleteComment(), deletePost(), getComments(), likePost(), reportComment(), reportPost() (+18 more)

### Community 8 - "NotificationsBody.tsx"
Cohesion: 0.17
Nodes (19): getNotificationSettings(), saveNotificationSettings(), GROUP_LABEL, NotificationsBody(), change(), changePause(), PauseChoice, SoonRow() (+11 more)

### Community 9 - "client.ts"
Cohesion: 0.03
Nodes (44): AppDeps, buildApp(), errorBody(), serverDir, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, VapidConfig (+36 more)

### Community 10 - "call.tsx"
Cohesion: 0.06
Nodes (51): AdScreen(), Navigation(), RootLayout(), ThemedStatusBar(), LoadState, PostScreen(), PostWithCommentsProps, styles (+43 more)

### Community 11 - "messages/service.ts"
Cohesion: 0.10
Nodes (38): hasBlocked(), afterSend(), badRequest(), cannotWrite(), checkShare(), missing(), ConversationRow, cursorSchema (+30 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "src/index.ts"
Cohesion: 0.03
Nodes (100): newPost(), newReportedPost(), sourceFiles(), loadConfig(), ScheduleConfig, resetCredentialAttempts(), STUDENT, STUDENT (+92 more)

### Community 14 - "t"
Cohesion: 0.04
Nodes (88): ProfileSetupScreen(), searchable(), SearchScreen(), loadMore(), State, styles, RoleIcon(), styles (+80 more)

### Community 15 - "push/service.ts"
Cohesion: 0.07
Nodes (30): deliver(), Payload, processPushJobs(), PushQueueDeps, retryDelayMs(), startPushQueue(), tick(), ALLOWED_PUSH_HOSTS (+22 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.23
Nodes (18): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), available() (+10 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.07
Nodes (44): CHROME_DIM, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles (+36 more)

### Community 20 - "realtime.ts"
Cohesion: 0.10
Nodes (19): BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket(), clearHistory(), deleteMessage(), emit() (+11 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.06
Nodes (82): notBlockedWith(), userNotFound(), idParam, registerFriendsRoutes(), accountOf(), me(), befriend(), canSeeContent() (+74 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.13
Nodes (27): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+19 more)

### Community 23 - "request"
Cohesion: 0.08
Nodes (42): byCode(), submit(), VerifyScreen(), resend(), submit(), attendEvent(), unattendEvent(), toggle() (+34 more)

### Community 24 - "blocks/service.ts"
Cohesion: 0.16
Nodes (18): cursorQuery, idParam, registerBlocksRoutes(), accountOf(), limited(), me(), block(), BlockCleanup (+10 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.03
Nodes (156): AccountStanding, dateFormat, forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), changePassword(), checkCurrentPassword() (+148 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.05
Nodes (68): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+60 more)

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
Nodes (57): CommentsDemoScreen(), styles, PostWithComments(), styles, VerifyScreen(), JoiningScreen(), styles, SettingsScreen() (+49 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (66): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+58 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.06
Nodes (65): deleteAccount(), purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), purgeOldNotifications(), storyLayerMedia (+57 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.08
Nodes (55): getForumTopics(), blockSidesOf(), notBlockedBy(), unlessBlocked(), notifySafely(), removeNotificationsFor(), loadAuthors(), idParam (+47 more)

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
Cohesion: 0.11
Nodes (26): clockOptions, dayOptions, formatBlockedUntil(), isInFuture(), kickButtonTitle(), kickFor(), minutesLeft(), muteFor() (+18 more)

### Community 46 - "Группа 46"
Cohesion: 0.13
Nodes (12): livekit-client@^2.25.0, call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported (+4 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.06
Nodes (68): AdType, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES, FilterCategory (+60 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.05
Nodes (64): authenticate(), touchLastSeen(), listQuery, noProfile(), registerNotificationsRoutes(), myProfile(), session(), ACTIONS (+56 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.16
Nodes (18): EventCard(), styles, coverUri(), styles, coverSeed(), EVENT_CATEGORY_LABEL, EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL (+10 more)

### Community 51 - "NotificationsScreen.tsx"
Cohesion: 0.11
Nodes (21): NotificationsRoute(), getNotifications(), getUnreadCount(), markNotificationsRead(), NotificationRow, RowView(), styles, NotificationsScreen() (+13 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.08
Nodes (33): VoiceScreen(), MicIcon(), useNow(), buzz(), styles, VoiceHome(), join(), onMic() (+25 more)

### Community 54 - "isBlockedEitherWay"
Cohesion: 0.19
Nodes (12): canMessage(), eitherWay(), isBlockedEitherWay(), allows(), areFriends(), canMention(), lastSeenFor(), markRead() (+4 more)

### Community 55 - "PhotoRow.tsx"
Cohesion: 0.23
Nodes (8): Drag, isMouseEvent(), PhotoRow(), photoTouch, styles, Thumb(), movePhoto(), PlusIcon()

### Community 56 - "live.ts"
Cohesion: 0.10
Nodes (24): socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners, presence (+16 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (48): AdCard(), styles, AdFilters, AdForm(), pickPhotos(), publish(), styles, AD_CATEGORIES (+40 more)

### Community 59 - "ad/new.tsx"
Cohesion: 0.22
Nodes (7): CHOICES, NewAdChooser(), styles, CategoryTile(), styles, BriefcaseGlyph(), ToolsGlyph()

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.08
Nodes (29): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+21 more)

### Community 65 - "schema/messages.ts"
Cohesion: 0.18
Nodes (9): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions, MESSAGE_REACTIONS, MessageGif (+1 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "forum-topic.tsx"
Cohesion: 0.12
Nodes (30): PhotoViewer(), attachmentsPreview(), blockedMessage(), buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES (+22 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.08
Nodes (49): NewAd_job(), NewAd_service(), NewTopicScreen(), DistrictSheet(), FIELD_HEIGHT, CheckLine(), ChoiceRow(), DescriptionField() (+41 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "registerMessagesRoutes"
Cohesion: 0.27
Nodes (11): registerMessagesRoutes(), accountOf(), me(), getConversation(), lastVisibleId(), listConversations(), notFound(), openConversation() (+3 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "Comments.tsx"
Cohesion: 0.04
Nodes (81): ForumTopicScreen(), back(), remove(), send(), Scroller, styles, FriendsScreen(), accept() (+73 more)

### Community 90 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.11
Nodes (37): NewAd_rent(), DISTRICTS, publish(), AMENITIES, AUDIENCES, DistrictChoice, districtLabel(), emptyRentDraft() (+29 more)

### Community 93 - "AdminScreen.tsx"
Cohesion: 0.06
Nodes (55): AdminRoute(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section, SECTIONS (+47 more)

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

### Community 99 - "nicknameStore.ts"
Cohesion: 0.25
Nodes (7): expo-secure-store@~58.0.3, current, emit(), listeners, setNickname(), subscribe(), expo-secure-store

### Community 100 - "react-native-svg"
Cohesion: 0.22
Nodes (9): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Glyph(), StoryTrash(), styles, TRASH_SIZE, TrashAnim, react-native-reanimated (+1 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.09
Nodes (27): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), getForumThread(), setForumBest(), setForumMessageLike(), setForumTopicLike() (+19 more)

### Community 102 - "rooms/friends.tsx"
Cohesion: 0.28
Nodes (5): Step(), styles, VoiceFriendsScreen(), EXAMPLES, Pair

### Community 103 - "JobForm.tsx"
Cohesion: 0.14
Nodes (27): EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX, JOB_COMPANY_MAX (+19 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "notifications.ts"
Cohesion: 0.10
Nodes (25): expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, NOTIFICATION_TYPES, notificationItemSchema, NOTIFICATIONS_PAGE_SIZE (+17 more)

### Community 107 - "ChatScreen.tsx"
Cohesion: 0.04
Nodes (91): ChatRoute(), MessagesScreen(), note(), share(), clearHistory(), deleteMessage(), editMessage(), getConversations() (+83 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "react"
Cohesion: 0.07
Nodes (40): createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles, describeRooms() (+32 more)

### Community 110 - "useColors"
Cohesion: 0.05
Nodes (55): LoginScreen(), styles, rules(), styles, VoiceSettingsScreen(), GENDERS, SignupScreen(), chain() (+47 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.15
Nodes (22): AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet, KnownDistrict (+14 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.08
Nodes (21): expo-haptics@~58.0.8, react-native-gesture-handler@~3.3.0, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium() (+13 more)

### Community 114 - "AttachmentParts.tsx"
Cohesion: 0.11
Nodes (32): DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment, attachmentId(), ATTACHMENTS_MAX (+24 more)

### Community 115 - "PrivacyBody.tsx"
Cohesion: 0.08
Nodes (24): endOtherSessions(), getLoginHistory(), savePrivacy(), EndOthers(), end(), PrivacyBody(), SoonRow(), styles (+16 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.14
Nodes (17): displayNameOf(), emptySignupValues, Gender, MIN_AGE, nameError(), SignupErrors, SignupField, TEACHER_ID_MAX (+9 more)

### Community 118 - "birth.ts"
Cohesion: 0.50
Nodes (6): ageOn(), formatDate(), ageLabel(), birthError(), birthLine(), today

### Community 119 - "TranslateBody.tsx"
Cohesion: 0.13
Nodes (24): NavRow(), cache, emit(), listeners, load(), loaded, setPref(), storageKey() (+16 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.12
Nodes (19): expo-sensors@~58.0.5, line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame (+11 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/store.ts"
Cohesion: 0.11
Nodes (24): AdView, buildAdView(), filled(), label(), labels(), money(), Spec, ads (+16 more)

### Community 125 - "uploadMessageFile"
Cohesion: 0.29
Nodes (5): cleanFileName(), fileLimit, matchesType(), uploadMessageFile(), invalid()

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
Cohesion: 0.04
Nodes (95): getMentionable(), GifSheet(), CommentComposer(), createStory(), deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory() (+87 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.23
Nodes (11): DateParts, DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit(), listeners (+3 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.22
Nodes (16): isUniqueViolation(), changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname() (+8 more)

### Community 137 - "MediaScreen.tsx"
Cohesion: 0.08
Nodes (35): MediaRoute(), BubbleAttachments(), getConversation(), getMedia(), AttachmentsBlock(), GifBlock(), photoUri(), ShareBlock() (+27 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 141 - "HelpBody.tsx"
Cohesion: 0.07
Nodes (38): AboutBody(), share(), DocPage(), SocialsPage(), styles, WhatsNewPage(), HelpBody(), openLink() (+30 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "i18n/index.ts"
Cohesion: 0.07
Nodes (41): ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), publish(), takePhoto(), Picked (+33 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 156 - "Db"
Cohesion: 0.11
Nodes (33): Db, idParam, registerEventsRoutes(), createEvent(), deleteEvent(), EventRow, getEvent(), hourAt() (+25 more)

### Community 159 - "ref_zod"
Cohesion: 0.03
Nodes (74): ProfileRef, forumTopicPhotos, params, query, registerLikesRoutes(), meOf(), Cursor, cursorSchema (+66 more)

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

### Community 169 - "theme.ts"
Cohesion: 0.05
Nodes (33): heightFor(), styles, MicButton(), MicIcon(), Props, styles, RoomControlsProps, SideProps (+25 more)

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
Cohesion: 0.04
Nodes (49): CategoryTile(), styles, SectionIcon(), styles, TypingIndicator(), styles, TypingDots(), NodeView() (+41 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 177 - "t"
Cohesion: 0.08
Nodes (41): FriendsOfScreen(), action(), add(), setFriendship(), run(), save(), openSeller(), confirm() (+33 more)

### Community 178 - "registration.ts"
Cohesion: 0.27
Nodes (6): SIGNUP_STEPS, SignupRole, SignupValues, fromIsoDate(), toIsoDate(), Signup

### Community 183 - "useSignedIn"
Cohesion: 0.04
Nodes (91): EventsScreen(), styles, ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, ProfileEditScreen() (+83 more)

### Community 185 - "EventCover.ts"
Cohesion: 0.46
Nodes (7): cache, chunk(), crc32(), crcTable, testPhoto(), u32(), zlibStored()

### Community 186 - "ReportDialog.tsx"
Cohesion: 0.18
Nodes (10): Props, REASON_KEY, reasonLabel(), REPORT_REASONS, ReportDialog(), ReportReason, reportText(), styles (+2 more)

### Community 191 - "devSessions.ts"
Cohesion: 0.17
Nodes (21): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), readTestSessions, Record, seedTestContent() (+13 more)

### Community 195 - "LikedScreen.tsx"
Cohesion: 0.10
Nodes (28): blocked, emit(), listeners, markBlocked(), markUnblocked(), subscribe(), useBlockedIds(), getMyLike() (+20 more)

### Community 201 - "[section].tsx"
Cohesion: 0.09
Nodes (23): GROUPS, ScheduleScreen(), styles, ListSection(), SectionScreen(), styles, AD_SECTIONS, AdKind (+15 more)

### Community 208 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 209 - "Перед запуском"
Cohesion: 0.50
Nodes (3): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Перед запуском

### Community 214 - "Button"
Cohesion: 0.06
Nodes (44): styles, WelcomeScreen(), enterAsGuest(), AdminList(), getProfilePosts(), getProfileReplies(), CommentRow(), CommentsCard() (+36 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1673 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `BlockedBody.tsx`, `FullCatalogHome.tsx`, `SellForm.tsx`, `icons.tsx`, `StoryEditor.tsx`, `NotificationsBody.tsx`, `MediaScreen.tsx`, `call.tsx`, `HelpBody.tsx`, `t`, `lib/push.ts`, `StoryOverlayView.tsx`, `i18n/index.ts`, `AccountPages.tsx`, `request`, `react-native`, `theme.ts`, `TabBar.tsx`, `features/rooms/moderation.ts`, `FilterSheet.tsx`, `Группа 46`, `eventsView.ts`, `NotificationsScreen.tsx`, `VoiceHome.tsx`, `useSignedIn`, `PhotoRow.tsx`, `live.ts`, `ads.ts`, `ad/new.tsx`, `ReportDialog.tsx`, `LikedScreen.tsx`, `forum-topic.tsx`, `[section].tsx`, `JobForm.tsx`, `ma`, `AvatarCropper.tsx`, `Button`, `Comments.tsx`, `RentForm.tsx`, `AdminScreen.tsx`, `c`, `notifications/format.test.ts`, `forum/store.ts`, `rooms/friends.tsx`, `JobForm.tsx`, `ChatScreen.tsx`, `react`, `useColors`, `AttachmentParts.tsx`, `PrivacyBody.tsx`, `signup.tsx`, `birth.ts`, `TranslateBody.tsx`, `Emblem.tsx`, `ads/store.ts`?**
  _High betweenness centrality (0.189) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `BlockedBody.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11182795698924732 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `BlockedBody.tsx`, `FullCatalogHome.tsx`, `SellForm.tsx`, `icons.tsx`, `profileCache.ts`, `NotificationsBody.tsx`, `MediaScreen.tsx`, `call.tsx`, `StoryEditor.tsx`, `HelpBody.tsx`, `t`, `lib/push.ts`, `StoryOverlayView.tsx`, `i18n/index.ts`, `AccountPages.tsx`, `request`, `react-native`, `mobile/package.json`, `theme.ts`, `TabBar.tsx`, `features/rooms/moderation.ts`, `FilterSheet.tsx`, `Группа 46`, `eventsView.ts`, `NotificationsScreen.tsx`, `VoiceHome.tsx`, `useSignedIn`, `PhotoRow.tsx`, `live.ts`, `ads.ts`, `ad/new.tsx`, `ReportDialog.tsx`, `demoComments.ts`, `devSessions.ts`, `LikedScreen.tsx`, `forum-topic.tsx`, `[section].tsx`, `JobForm.tsx`, `AvatarCropper.tsx`, `Button`, `Comments.tsx`, `Map3DScreen.tsx`, `RentForm.tsx`, `AdminScreen.tsx`, `notifications/format.test.ts`, `Scene.tsx`, `nicknameStore.ts`, `forum/store.ts`, `rooms/friends.tsx`, `JobForm.tsx`, `ChatScreen.tsx`, `useColors`, `StoryCanvas.tsx`, `AttachmentParts.tsx`, `PrivacyBody.tsx`, `TranslateBody.tsx`, `MapChrome.tsx`, `Emblem.tsx`, `ads/store.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._