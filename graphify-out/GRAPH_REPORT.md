# Graph Report - Social_Network_KubSU  (2026-12-06)

## Corpus Check
- 691 files · ~627,785 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6093 nodes · 20402 edges · 217 communities (173 shown, 44 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 627 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `9f043d61`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- moderation/service.ts
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- messages/messages.ts
- FilterSheet.tsx
- AdDetailScreen.tsx
- useComments
- src/forum/forum.ts
- createLiveKitGateway
- call.tsx
- messages/service.ts
- i18n.test.mjs
- ref_vitest
- t
- features/forum/forum.ts
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- forum-topic.tsx
- posts/service.ts
- [item].tsx
- lib/api.ts
- StoryViewer.tsx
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
- ApiError
- Группа 37
- Группа 38
- Группа 39
- Группа 40
- Группа 41
- ha
- Группа 43
- Группа 44
- t
- Группа 46
- FilterSheet.tsx
- Группа 48
- notifications/service.ts
- eventsView.ts
- Comments.tsx
- Группа 52
- VoiceHome.tsx
- messages/api.ts
- PhotoRow.tsx
- live.ts
- Группа 57
- ads.ts
- stories/stories.ts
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
- schema/forum.ts
- ma
- terrain.ts
- AvatarCropper.tsx
- MessageIcons.tsx
- resources.ts
- draco_decoder.js
- useFail
- attachments.ts
- Map3DScreen.tsx
- profile.ts
- AdminScreen.tsx
- c
- StoryEditor
- build_campus.py
- W
- Scene.tsx
- nicknameStore.ts
- react-native-svg
- forum/store.ts
- thread.ts
- features/events/events.ts
- cone
- map3d-osm.mjs
- NotificationsScreen.tsx
- ChatScreen.tsx
- build-addresses.py
- VoiceMenu.tsx
- FormKit.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- ChatComposer.tsx
- PrivacyBody.tsx
- createRedisBus
- signup.tsx
- gif/gifs.ts
- TranslateBody.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/store.ts
- core.ts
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
- friends.ts
- friends/testData.ts
- sharePicker.ts
- HelpBody.tsx
- types.ts
- 3D-карта: какие фото нужны
- stairs
- gifsru.ts
- weekSchedule.ts
- korp_l
- compose.tsx
- GifsPage
- StoryControls.tsx
- pages.tsx
- callRuntimeCallbacks
- SessionContextValue
- sort.ts
- StoryCamera
- Db
- Props
- Shared
- src/index.ts
- design-screen.md
- schema/stories.ts
- Props
- prefs.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- useColors
- Английский: словарь терминов
- Армянский: словарь терминов
- plural.ts
- icons.tsx
- design-fixer-small.md
- createLatestSaver
- storyBackgrounds.ts
- ChatListScreen
- signup.tsx
- schema/rooms.ts
- BirthDatePicker
- verification.ts
- scripts
- useSignedIn
- ZoomPage
- scheduleExample.ts
- Props
- friends/api.ts
- features/posts/live.ts
- privacyApi.ts
- devSessions.ts
- createGifsRuProvider
- weather.ts
- buildTree
- setup
- PostWithCommentsProps
- greetingText.ts
- Options
- RoomControlsProps
- ItemProps
- ads.test.ts
- chain
- Feed
- Props
- Props
- QuickAction
- Props
- Props
- Перед запуском
- Props
- Props
- Props
- PressableAction
- ErrorText
- CodeFieldProps
- ConfirmDialogProps

## God Nodes (most connected - your core abstractions)
1. `t()` - 582 edges
2. `useColors()` - 396 edges
3. `ha()` - 234 edges
4. `react-native` - 199 edges
5. `react` - 192 edges
6. `useSignedIn()` - 166 edges
7. `type` - 145 edges
8. `ja()` - 144 edges
9. `request()` - 138 edges
10. `Button()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Устройство проекта` --references--> `findAdmin()`  [INFERRED]
  .claude/agents/app-connector.md → apps/server/src/admin/service.ts
- `Устройство проекта` --references--> `requireAdmin()`  [INFERRED]
  .claude/agents/app-connector.md → apps/server/src/admin/service.ts
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (217 total, 44 thin omitted)

### Community 0 - "moderation/service.ts"
Cohesion: 0.06
Nodes (34): Member, NOW, applyPassedVote(), castBallot(), countBallots(), expireDueVotes(), loadOpenRoom(), ModerationDeps (+26 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (48): DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag, ScheduleConfig, VoiceConfig, DbHandle, DbOptions, migrationsFolder (+40 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.15
Nodes (25): CatalogScreen(), styles, AdRow(), useAds(), AskGlyph(), BriefcaseGlyph(), ChatGlyph(), HomeGlyph() (+17 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "messages/messages.ts"
Cohesion: 0.04
Nodes (44): Deps, idParam, unreadTotal(), attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent (+36 more)

### Community 5 - "FilterSheet.tsx"
Cohesion: 0.03
Nodes (170): NewAd_job(), NewAd_rent(), NewAd_sell(), NewAd_service(), NewTopicScreen(), AddressField(), styles, getAddressIndex() (+162 more)

### Community 6 - "AdDetailScreen.tsx"
Cohesion: 0.06
Nodes (52): AdCard(), styles, adsCountText(), AdType, AdView, buildAdView(), filled(), label() (+44 more)

### Community 7 - "useComments"
Cohesion: 0.27
Nodes (12): flatten(), merge(), remember(), rootOf(), useComments(), drop(), hasMoreReplies(), loadMore() (+4 more)

### Community 8 - "src/forum/forum.ts"
Cohesion: 0.05
Nodes (44): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), getForumTopics() (+36 more)

### Community 10 - "call.tsx"
Cohesion: 0.07
Nodes (49): AdScreen(), Navigation(), RootLayout(), ThemedStatusBar(), LoadState, PostScreen(), PostWithComments(), styles (+41 more)

### Community 11 - "messages/service.ts"
Cohesion: 0.04
Nodes (69): readMedia(), MediaStorage, findProfileId(), BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, registerMessagesSocket() (+61 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (98): newPost(), newReportedPost(), sourceFiles(), serverDir, loadConfig(), VapidConfig, isBanned(), resetCredentialAttempts() (+90 more)

### Community 14 - "t"
Cohesion: 0.06
Nodes (48): RoleIcon(), styles, COURSES, EditProfile(), goTo(), toBirth(), ErrorLine(), FadeText() (+40 more)

### Community 15 - "features/forum/forum.ts"
Cohesion: 0.09
Nodes (38): ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, DEFAULT_LIFETIME, FORUM_CATEGORIES, ForumCategory (+30 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.19
Nodes (21): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), enable() (+13 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.08
Nodes (36): clamp01(), clampSize(), hsvToHex(), INK_PALETTE, isLight(), newItemId(), scaledFont(), sliderToValue() (+28 more)

### Community 20 - "forum-topic.tsx"
Cohesion: 0.11
Nodes (24): ForumTopicScreen(), back(), openFile(), remove(), Scroller, styles, participantsLine(), categoryLabel() (+16 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.06
Nodes (65): canSeeContent(), channelOf(), Envelope, envelopeSchema, forViewer(), handleCommentsSocket(), LiveDeps, LiveSocket (+57 more)

### Community 22 - "[item].tsx"
Cohesion: 0.18
Nodes (11): GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles, TITLES, SocialsPage(), AccountBody(), HelpBody() (+3 more)

### Community 23 - "lib/api.ts"
Cohesion: 0.06
Nodes (56): submit(), submit(), changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange() (+48 more)

### Community 24 - "StoryViewer.tsx"
Cohesion: 0.09
Nodes (25): Router, StoryRing, styles, useStoryRings(), deleteStory(), getStories(), getStoryViewers(), markStoryViewed() (+17 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.03
Nodes (154): AccountStanding, dateFormat, getAccountStanding(), requireCapability(), changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion() (+146 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.04
Nodes (71): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+63 more)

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
Cohesion: 0.07
Nodes (38): SettingsScreen(), styles, ThemeBody(), LanguageBody(), styles, apply(), connectLanguageStorage(), setLanguage() (+30 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (75): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+67 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.07
Nodes (43): deleteAccount(), purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications() (+35 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "ApiError"
Cohesion: 0.05
Nodes (93): forbidden(), requireNotBanned(), block(), BlockCleanup, blockSidesOf(), canMessage(), cleanups, cursorSchema (+85 more)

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

### Community 45 - "t"
Cohesion: 0.04
Nodes (75): create(), accept(), confirmRemove(), decline(), FriendsOfScreen(), action(), add(), setFriendship() (+67 more)

### Community 46 - "Группа 46"
Cohesion: 0.15
Nodes (10): call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call (+2 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.05
Nodes (84): FriendsScreen(), goTo(), listHeader(), tabLabel(), AdFilters, applyFilters(), countActive(), districtOf() (+76 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (66): notBlockedWith(), userNotFound(), idParam, registerFriendsRoutes(), accountOf(), me(), allows(), areFriends() (+58 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.11
Nodes (27): attendEvent(), getEvents(), unattendEvent(), EventCard(), coverUri(), EventSheet(), share(), toggle() (+19 more)

### Community 51 - "Comments.tsx"
Cohesion: 0.11
Nodes (21): visibleCommentText(), CommentList(), CommentListProps, CommentRowProps, CommentsApi, DeletedRow(), MentionLine(), NodeView() (+13 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.11
Nodes (29): VoiceScreen(), NickEditor(), useNow(), buzz(), styles, VoiceHome(), join(), onMic() (+21 more)

### Community 54 - "messages/api.ts"
Cohesion: 0.07
Nodes (19): deleteMessage(), editMessage(), getMessages(), page(), reactToMessage(), confirmDelete(), loadOlder(), react() (+11 more)

### Community 55 - "PhotoRow.tsx"
Cohesion: 0.23
Nodes (8): Drag, isMouseEvent(), PhotoRow(), photoTouch, styles, Thumb(), movePhoto(), PlusIcon()

### Community 56 - "live.ts"
Cohesion: 0.11
Nodes (21): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+13 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.08
Nodes (34): AdForm(), pickPhotos(), publish(), styles, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS (+26 more)

### Community 59 - "stories/stories.ts"
Cohesion: 0.07
Nodes (27): createPhotoStoryRequestSchema, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place (+19 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.13
Nodes (17): Gif, commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif (+9 more)

### Community 65 - "schema/messages.ts"
Cohesion: 0.14
Nodes (9): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions, MESSAGE_REACTIONS, MessageGif (+1 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "forum-topic.tsx"
Cohesion: 0.16
Nodes (21): attachmentsPreview(), blockedMessage(), buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, replyPreview() (+13 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "schema/forum.ts"
Cohesion: 0.10
Nodes (20): id(), time(), mediaFiles, profiles, eventAttendees, events, forumMessageAttachments, forumMessageLikes (+12 more)

### Community 83 - "ma"
Cohesion: 0.15
Nodes (40): Aa(), ac(), bc(), $c(), cc(), $d(), Da(), Dd() (+32 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "MessageIcons.tsx"
Cohesion: 0.13
Nodes (18): useMessagesUnread(), ChecksIcon(), CopyIcon(), FileIcon(), ForwardIcon(), line(), MicIcon(), NewMessageIcon() (+10 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "useFail"
Cohesion: 0.07
Nodes (52): FRIEND_TITLE, FriendButton(), LoadState, ProfileByIdScreen(), styles, UnblockButton(), run(), blockUser() (+44 more)

### Community 90 - "attachments.ts"
Cohesion: 0.16
Nodes (22): uploadForumFile(), Attachment, attachmentId(), ATTACHMENTS_MAX, EXT, FILE_KIND_LABEL, FILE_MAX_BYTES, FILE_TYPES (+14 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "profile.ts"
Cohesion: 0.09
Nodes (20): dateOnlySchema, DEFAULT_PROFILE_PRIVACY, MyProfileResponse, myProfileResponseSchema, PrivacyResponse, PROFILE_ABOUT_MAX, PROFILE_COURSE_MAX, PROFILE_DEPARTMENT_MAX (+12 more)

### Community 93 - "AdminScreen.tsx"
Cohesion: 0.06
Nodes (57): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+49 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "StoryEditor"
Cohesion: 0.15
Nodes (17): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+9 more)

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
Cohesion: 0.20
Nodes (10): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Glyph(), StoryTrash(), styles, TRASH_SIZE, TrashAnim, useTrashAnimation() (+2 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.13
Nodes (20): fromServer(), addReply(), dropTopic(), listeners, NO_REPLIES, own(), patchReplies(), patchTopic() (+12 more)

### Community 102 - "thread.ts"
Cohesion: 0.16
Nodes (13): askDelete(), scrollToEnd(), send(), buildThread(), together(), listTime(), messageKey(), newClientId() (+5 more)

### Community 103 - "features/events/events.ts"
Cohesion: 0.19
Nodes (12): EventRow(), styles, EVENT_FILTERS, EventFilter, formatEventDate(), formatEventDay(), pad(), list (+4 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "NotificationsScreen.tsx"
Cohesion: 0.05
Nodes (51): NotificationsRoute(), getNotifications(), getUnreadCount(), markNotificationsRead(), ACTIONS, notificationParts(), notificationText(), anna (+43 more)

### Community 107 - "ChatScreen.tsx"
Cohesion: 0.05
Nodes (50): ChatRoute(), searchable(), SearchScreen(), loadMore(), note(), PhotoViewer(), BubbleAttachments(), markRead() (+42 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.14
Nodes (20): getSlots(), RoomEntry(), handlePress(), SlotList(), SlotRow(), styles, calendarDaysBetween(), dateOptions (+12 more)

### Community 110 - "FormKit.tsx"
Cohesion: 0.13
Nodes (22): LoginScreen(), styles, SignupScreen(), Ymd, AuthFormScreen(), BirthDateField(), CalendarGlyph(), CheckLine() (+14 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.15
Nodes (21): AddressData, AddressIndex, buildIndex(), districtOf(), highlight(), IndexedStreet, KnownDistrict, matchesAll() (+13 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.08
Nodes (20): expo-haptics@~58.0.8, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps (+12 more)

### Community 114 - "ChatComposer.tsx"
Cohesion: 0.05
Nodes (50): DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, fileKind(), PaperclipIcon(), ReplyComposer() (+42 more)

### Community 115 - "PrivacyBody.tsx"
Cohesion: 0.08
Nodes (34): getNotificationSettings(), saveNotificationSettings(), GROUP_LABEL, NotificationsBody(), change(), changePause(), PauseChoice, SoonRow() (+26 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signup.tsx"
Cohesion: 0.13
Nodes (22): ageOn(), displayNameOf(), emptySignupValues, formatDate(), nameError(), SignupErrors, TEACHER_ID_MAX, student (+14 more)

### Community 118 - "gif/gifs.ts"
Cohesion: 0.21
Nodes (14): fetchGifs(), GifBrowser(), loadMore(), onScroll(), appendGifs(), fromServerGif(), searchTestGifs(), ShownGif (+6 more)

### Community 119 - "TranslateBody.tsx"
Cohesion: 0.22
Nodes (13): NavRow(), translateIntro(), translateNote(), translateSampleOriginal(), languageOf(), NO_RECENT, SampleText(), styles (+5 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.14
Nodes (14): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+6 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.13
Nodes (16): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Frame, OrbitDot(), OrbitDotProps (+8 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/store.ts"
Cohesion: 0.16
Nodes (17): ads, base, listeners, subscribe(), author(), base, hoursAgo(), testAdsForFilters() (+9 more)

### Community 125 - "core.ts"
Cohesion: 0.12
Nodes (16): ACCOUNT_CODE_PURPOSES, accountCodes, adminAuditLog, emailChangeCodes, friendships, loginEvents, notificationActors, notifications (+8 more)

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
Cohesion: 0.12
Nodes (22): getMentionable(), CHROME_DIM, CHROME_ICON, chromeText, EdgeScrim(), styles, Brush, BRUSH_LABEL (+14 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.20
Nodes (12): DateParts, fromIsoDate(), DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit() (+4 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.15
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 137 - "MediaScreen.tsx"
Cohesion: 0.13
Nodes (15): MediaRoute(), getConversation(), getMedia(), dm, domainOf(), MediaScreen(), loadMore(), monthTitle() (+7 more)

### Community 138 - "friends.ts"
Cohesion: 0.12
Nodes (16): Audience, AUDIENCES, audienceSchema, EndSessionsResponse, friendItemSchema, FriendRequests, FriendshipResponse, FRIENDSHIPS (+8 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "sharePicker.ts"
Cohesion: 0.17
Nodes (14): fromConversation(), ShareHost(), close(), closePicker(), emit(), markPickerHost(), openNewMessage(), PickerRequest (+6 more)

### Community 141 - "HelpBody.tsx"
Cohesion: 0.09
Nodes (26): AboutBody(), share(), styles, APP_BUILD, APP_RATE_URL, APP_VERSION, appAbout(), appMadeFor() (+18 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "gifsru.ts"
Cohesion: 0.17
Nodes (14): imageOnly(), MediaObject, parseGifsRuPage(), ResultItem, safeImage(), sizeOf(), tokenExpiry(), Gif (+6 more)

### Community 146 - "weekSchedule.ts"
Cohesion: 0.20
Nodes (9): now, DayGroup, dayLabel(), dayOptions, daysBetween(), groupSlotsByDay(), startOfDay(), now (+1 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "compose.tsx"
Cohesion: 0.09
Nodes (34): ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), publish(), takePhoto(), Picked (+26 more)

### Community 149 - "GifsPage"
Cohesion: 0.22
Nodes (5): GifCache, MemoryGifCache, GifProvider, FakeGifs, GifsPage

### Community 150 - "StoryControls.tsx"
Cohesion: 0.23
Nodes (12): react-native-gesture-handler@~3.3.0, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles (+4 more)

### Community 151 - "pages.tsx"
Cohesion: 0.19
Nodes (8): SettingsPageScreen(), DocPage(), WhatsNewPage(), PageDef, PAGES, settingsPage(), PageTitle(), DOCS

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "sort.ts"
Cohesion: 0.20
Nodes (7): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE

### Community 155 - "StoryCamera"
Cohesion: 0.27
Nodes (9): AnimatedCircle, StoryCamera(), onCaptureLongPress(), onCapturePress(), onCaptureRelease(), shoot(), startVideo(), stopVideo() (+1 more)

### Community 156 - "Db"
Cohesion: 0.07
Nodes (33): Db, idParam, registerEventsRoutes(), createEvent(), deleteEvent(), EventRow, getEvent(), hourAt() (+25 more)

### Community 159 - "src/index.ts"
Cohesion: 0.03
Nodes (98): AppDeps, buildApp(), errorBody(), authenticate(), cursorQuery, idParam, touchLastSeen(), PerAccountLimiter (+90 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 161 - "schema/stories.ts"
Cohesion: 0.18
Nodes (7): stories, storyLayerMedia, storyReplies, storyViews, STORY_MEDIA_TYPES, STORY_VISIBILITIES, StoryOverlay

### Community 163 - "prefs.ts"
Cohesion: 0.36
Nodes (9): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe() (+1 more)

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
Nodes (134): CHOICES, styles, styles, GROUPS, ScheduleScreen(), styles, styles, CommentsDemoScreen() (+126 more)

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "plural.ts"
Cohesion: 0.27
Nodes (7): Как писать код, Перевод интерфейса, Проверка, Тексты, joinName(), plural(), splitName()

### Community 173 - "icons.tsx"
Cohesion: 0.04
Nodes (66): SectionIcon(), styles, CATALOG_TILES, CatalogTile, Props, SpeakingRing(), styles, Tile() (+58 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 176 - "storyBackgrounds.ts"
Cohesion: 0.29
Nodes (6): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), STORY_TEXT_BGS, StoryTextBg

### Community 177 - "ChatListScreen"
Cohesion: 0.21
Nodes (11): MessagesScreen(), clearHistory(), getConversations(), setMuted(), ChatListScreen(), confirmDelete(), loadMore(), patch() (+3 more)

### Community 178 - "signup.tsx"
Cohesion: 0.20
Nodes (11): GENDERS, styles, parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), Gender, MIN_AGE (+3 more)

### Community 179 - "schema/rooms.ts"
Cohesion: 0.20
Nodes (9): personas, roomParticipations, roomPersonalMutes, roomReports, rooms, roomSanctions, roomVoteBallots, roomVotes (+1 more)

### Community 180 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 181 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 182 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 183 - "useSignedIn"
Cohesion: 0.04
Nodes (71): NewAdChooser(), EventsScreen(), useGuestExit(), ProfileEditScreen(), ProfileSetupScreen(), FeedScreen(), styles, TabsLayout() (+63 more)

### Community 184 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 185 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 188 - "friends/api.ts"
Cohesion: 0.29
Nodes (6): getFriendRequests(), getFriends(), friendRequestsSchema, friendshipResponseSchema, friendsListSchema, mentionableSchema

### Community 189 - "features/posts/live.ts"
Cohesion: 0.38
Nodes (6): commentsLiveUrl(), FINAL_CLOSE_CODES, parseLiveEvent(), useCommentEvents(), API_URL, commentLiveEventSchema

### Community 190 - "privacyApi.ts"
Cohesion: 0.29
Nodes (6): endSessionsResponseSchema, LoginEvent, loginHistorySchema, privacyResponseSchema, ProfilePrivacy, UpdatePrivacyRequest

### Community 191 - "devSessions.ts"
Cohesion: 0.17
Nodes (20): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), readTestSessions, Record, seedTestContent() (+12 more)

### Community 192 - "createGifsRuProvider"
Cohesion: 0.57
Nodes (5): createGifsRuProvider(), call(), load(), login(), tokenOf()

### Community 193 - "weather.ts"
Cohesion: 0.40
Nodes (4): formatTemp(), TEST_WEATHER, Weather, WeatherKind

### Community 194 - "buildTree"
Cohesion: 0.47
Nodes (6): buildTree(), own(), parentNode(), setDepth(), setMissing(), trueDepth()

### Community 195 - "setup"
Cohesion: 0.40
Nodes (5): photo(), setup(), call(), publish(), upload()

### Community 201 - "ads.test.ts"
Cohesion: 0.13
Nodes (18): ListSection(), SectionScreen(), AdDraft, categoryOfAd(), categoryOfFilter(), filterAds(), filterByAdFilter(), filterByCategory() (+10 more)

### Community 209 - "Перед запуском"
Cohesion: 0.50
Nodes (3): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Перед запуском

### Community 214 - "ErrorText"
Cohesion: 0.05
Nodes (56): useBlockedIds(), getMyLike(), getMyLikes(), FILTERS, keyOf(), LikedScreen(), open(), Row() (+48 more)

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1823 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `FullCatalogHome.tsx`, `FilterSheet.tsx`, `AdDetailScreen.tsx`, `StoryEditor.tsx`, `src/forum/forum.ts`, `MediaScreen.tsx`, `call.tsx`, `sharePicker.ts`, `HelpBody.tsx`, `t`, `features/forum/forum.ts`, `lib/push.ts`, `weekSchedule.ts`, `StoryOverlayView.tsx`, `forum-topic.tsx`, `compose.tsx`, `[item].tsx`, `lib/api.ts`, `StoryViewer.tsx`, `pages.tsx`, `sort.ts`, `StoryCamera`, `StoryControls.tsx`, `react-native`, `useColors`, `plural.ts`, `icons.tsx`, `Группа 46`, `FilterSheet.tsx`, `ChatListScreen`, `signup.tsx`, `eventsView.ts`, `BirthDatePicker`, `Comments.tsx`, `messages/api.ts`, `useSignedIn`, `ZoomPage`, `PhotoRow.tsx`, `ads.ts`, `VoiceHome.tsx`, `forum-topic.tsx`, `greetingText.ts`, `ads.test.ts`, `ma`, `AvatarCropper.tsx`, `ErrorText`, `MessageIcons.tsx`, `useFail`, `attachments.ts`, `AdminScreen.tsx`, `c`, `StoryEditor`, `forum/store.ts`, `thread.ts`, `features/events/events.ts`, `NotificationsScreen.tsx`, `ChatScreen.tsx`, `VoiceMenu.tsx`, `FormKit.tsx`, `ChatComposer.tsx`, `PrivacyBody.tsx`, `signup.tsx`, `gif/gifs.ts`, `TranslateBody.tsx`, `Emblem.tsx`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `moderation/service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `useColors()` connect `useColors` to `FullCatalogHome.tsx`, `FilterSheet.tsx`, `AdDetailScreen.tsx`, `MediaScreen.tsx`, `call.tsx`, `sharePicker.ts`, `HelpBody.tsx`, `t`, `features/forum/forum.ts`, `lib/push.ts`, `forum-topic.tsx`, `compose.tsx`, `[item].tsx`, `pages.tsx`, `StoryViewer.tsx`, `lib/api.ts`, `react-native`, `t`, `icons.tsx`, `FilterSheet.tsx`, `ChatListScreen`, `signup.tsx`, `eventsView.ts`, `BirthDatePicker`, `Comments.tsx`, `VoiceHome.tsx`, `useSignedIn`, `PhotoRow.tsx`, `ads.ts`, `devSessions.ts`, `forum-topic.tsx`, `ads.test.ts`, `ErrorText`, `MessageIcons.tsx`, `useFail`, `Map3DScreen.tsx`, `AdminScreen.tsx`, `features/events/events.ts`, `NotificationsScreen.tsx`, `ChatScreen.tsx`, `VoiceMenu.tsx`, `FormKit.tsx`, `ChatComposer.tsx`, `PrivacyBody.tsx`, `gif/gifs.ts`, `TranslateBody.tsx`, `MapChrome.tsx`, `Emblem.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._