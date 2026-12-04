# Graph Report - Social_Network_KubSU  (2026-12-04)

## Corpus Check
- 662 files · ~557,122 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 5673 nodes · 18693 edges · 230 communities (165 shown, 65 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 620 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `3428c6ce`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dateFormat
- moderation/service.ts
- FullCatalogHome.tsx
- Сервер: настройки и зависимости
- core.ts
- SellForm.tsx
- showToast
- posts/api.test.ts
- PrivacyBody.tsx
- createLiveKitGateway
- components.tsx
- profile.ts
- i18n.test.mjs
- ref_vitest
- t
- ProfileViewProps
- lib/push.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- AdDetailParts.tsx
- posts/service.ts
- AccountPages.tsx
- request
- Comments.tsx
- core/routes.ts
- Документы: три личности и качество
- admin/service.ts
- ItemProps
- Настройки TypeScript
- Группа 30
- icons.tsx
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
- useNotifications
- Группа 52
- VoiceHome.tsx
- shared/src/core/errors.ts
- auth.ts
- friends.ts
- Группа 57
- ads.ts
- verification.ts
- call.tsx
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- StoryEditor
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
- stories/stories.ts
- resources.ts
- draco_decoder.js
- react-native
- devDependencies
- Map3DScreen.tsx
- RentForm.tsx
- PostReportCard.tsx
- la
- notifications/format.test.ts
- build_campus.py
- W
- Scene.tsx
- MediaStorage
- StoryEditor.tsx
- forum/store.ts
- ServiceForm.tsx
- JobForm.tsx
- cone
- map3d-osm.mjs
- notifications.ts
- ChatListScreen.tsx
- build-addresses.py
- VoiceMenu.tsx
- FormKit.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- AttachmentParts.tsx
- privacyApi.ts
- AdminScreen.tsx
- signup.tsx
- chatMedia.ts
- prefs.ts
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- features/forum/forum.ts
- ads/store.ts
- PostCardProps
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- VoiceMic.tsx
- CircleProps
- StoryCamera.tsx
- profileCache.ts
- persona/service.ts
- MessageBubble
- sort.ts
- friends/testData.ts
- admin.ts
- settingsContent.ts
- types.ts
- 3D-карта: какие фото нужны
- stairs
- stories/api.ts
- weekSchedule.ts
- korp_l
- compose.tsx
- BirthDatePicker
- ProfileFormProps
- features/events/events.ts
- callRuntimeCallbacks
- SessionContextValue
- AboutBody.tsx
- ZoomPage
- src/events/events.ts
- Props
- Shared
- src/index.ts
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
- events/api.ts
- Scroller
- PushSetup.tsx
- registration.ts
- QuickAction
- Props
- admin/api.test.ts
- chat.ts
- useSignedIn
- CommentListProps
- EventCover.ts
- Props
- friends/api.ts
- Props
- createLatestSaver
- devSessions.ts
- PressableAction
- CodeFieldProps
- ConfirmDialogProps
- useLikes
- MediaScreen
- thread.test.ts
- pages.tsx
- Props
- Props
- scheduleExample.ts
- patchTopic
- Feed
- profile/links.test.ts
- Props
- banText.ts
- Options
- security-reviewer.md
- Перед запуском
- Ib
- Props
- Props
- Props
- Props
- LatestSaver
- Props
- Props
- Props
- CatalogTile
- ProfilePostsProps
- Options
- OrbProps
- TileProps
- Stories
- ChipsProps
- ProfileBodyProps
- SegmentedProps
- RowProps
- UnderlineTabsProps

## God Nodes (most connected - your core abstractions)
1. `t()` - 565 edges
2. `useColors()` - 395 edges
3. `ha()` - 234 edges
4. `react-native` - 195 edges
5. `react` - 185 edges
6. `useSignedIn()` - 154 edges
7. `type` - 145 edges
8. `ja()` - 144 edges
9. `Button()` - 119 edges
10. `request()` - 118 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `findProfileId()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/core/profile/service.ts
- `Устройство проекта` --references--> `can()`  [INFERRED]
  .claude/agents/api-builder.md → packages/shared/src/core/roles.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (230 total, 65 thin omitted)

### Community 0 - "dateFormat"
Cohesion: 0.13
Nodes (16): formatBlockedUntil(), calendarDaysBetween(), dateOptions, formatMinutesLeft(), startOfDay(), now, timeOptions, cache (+8 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.04
Nodes (66): ScheduleConfig, closeFinishedRooms(), joinSlot(), leaveRoom(), pickRoom(), Room, RoomDeps, roomNotOpen() (+58 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.08
Nodes (42): CHOICES, styles, CatalogScreen(), styles, AdRow(), AdRowProps, styles, Ad (+34 more)

### Community 3 - "Сервер: настройки и зависимости"
Cohesion: 0.05
Nodes (48): dependencies, @app/shared@workspace:*, drizzle-orm@^0.45.4, @electric-sql/pglite@^0.5.17, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0 (+40 more)

### Community 4 - "core.ts"
Cohesion: 0.05
Nodes (44): Db, id(), time(), ACCOUNT_CODE_PURPOSES, accountCodes, adminAuditLog, emailChangeCodes, friendships (+36 more)

### Community 5 - "SellForm.tsx"
Cohesion: 0.12
Nodes (27): NewAd_sell(), CategorySheet(), back(), choose(), go(), Group, styles, categoryLabel() (+19 more)

### Community 6 - "showToast"
Cohesion: 0.05
Nodes (51): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), tabLabel(), adsCountText(), sinceText() (+43 more)

### Community 7 - "posts/api.test.ts"
Cohesion: 0.07
Nodes (26): createPost(), deleteComment(), deletePost(), getComments(), getPost(), getProfilePosts(), likePost(), reportComment() (+18 more)

### Community 8 - "PrivacyBody.tsx"
Cohesion: 0.05
Nodes (66): GUEST_ITEMS, ItemBody(), SettingsItemScreen(), styles, ThemeBody(), TITLES, getBlocked(), SocialsPage() (+58 more)

### Community 10 - "components.tsx"
Cohesion: 0.05
Nodes (68): AdScreen(), NewAdChooser(), GROUPS, ScheduleScreen(), styles, ListSection(), SectionScreen(), styles (+60 more)

### Community 11 - "profile.ts"
Cohesion: 0.09
Nodes (20): dateOnlySchema, DEFAULT_PROFILE_PRIVACY, MyProfileResponse, myProfileResponseSchema, PrivacyResponse, PROFILE_ABOUT_MAX, PROFILE_COURSE_MAX, PROFILE_DEPARTMENT_MAX (+12 more)

### Community 12 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (90): now, newPost(), newReportedPost(), sourceFiles(), AppDeps, buildApp(), errorBody(), serverDir (+82 more)

### Community 14 - "t"
Cohesion: 0.03
Nodes (102): Placeholder(), ProfileSetupScreen(), VerifyScreen(), resend(), submit(), RoleIcon(), styles, GifBrowser() (+94 more)

### Community 16 - "lib/push.ts"
Cohesion: 0.35
Nodes (10): registerPushDevice(), removePushDevice(), available(), disablePush(), enablePush(), getPushStatus(), projectId(), PushStatus (+2 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.07
Nodes (45): clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal(), styles, VerticalSlider() (+37 more)

### Community 20 - "AdDetailParts.tsx"
Cohesion: 0.21
Nodes (15): contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput(), PHONE_DIGITS (+7 more)

### Community 21 - "posts/service.ts"
Cohesion: 0.05
Nodes (78): FeedPage, mergeFirstPage(), userNotFound(), canSeeContent(), privateAccount(), visibleAuthor(), removeNotificationsFor(), findProfileId() (+70 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.13
Nodes (32): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+24 more)

### Community 23 - "request"
Cohesion: 0.06
Nodes (31): getFeed(), post, getProfileReplies(), loadMore(), API_URL, authGuest(), authVerify(), checkUsername() (+23 more)

### Community 24 - "Comments.tsx"
Cohesion: 0.10
Nodes (27): CommentsDemoScreen(), styles, GifPreview(), GifSheet(), CommentComposer(), CommentList(), CommentRow(), CommentsApi (+19 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.03
Nodes (131): AccountStanding, dateFormat, deleteAccount(), forbidden(), getAccountStanding(), isBanned(), requireCapability(), requireNotBanned() (+123 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.05
Nodes (65): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+57 more)

### Community 29 - "Настройки TypeScript"
Cohesion: 0.10
Nodes (17): compilerOptions, types, extends, include, extends, include, compilerOptions, esModuleInterop (+9 more)

### Community 30 - "Группа 30"
Cohesion: 0.13
Nodes (19): Правила импорта: модуль → ядро; feed берёт из posts и stories, Структура кода: lib/ui — ядро, features/<модуль> — модули, Деление на ядро и модули; зависимости только модуль → ядро, Модуль «Лента» (единственный, кому можно обращаться к другому модулю), Модуль «Посты», Модуль «Голосовые комнаты», Модуль «Истории» (24 часа, maintenance.ts), requireProfile — «кто я» для модулей соцсети (+11 more)

### Community 31 - "icons.tsx"
Cohesion: 0.06
Nodes (54): SettingsScreen(), styles, styles, WelcomeScreen(), enterAsGuest(), AdPhoto(), SectionIcon(), styles (+46 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (71): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+63 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.07
Nodes (41): purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications(), forumTopicPhotos (+33 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "forum/service.ts"
Cohesion: 0.05
Nodes (66): getForumTopics(), block(), BlockCleanup, blockSidesOf(), canMessage(), cleanups, cursorSchema, eitherWay() (+58 more)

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
Nodes (94): ha(), Ae(), ah(), Ba(), bg(), bi(), Ca(), Ce() (+86 more)

### Community 43 - "Группа 43"
Cohesion: 0.20
Nodes (14): Лента: GET /v1/feed, Фото: POST /v1/media, GET /v1/media/:id, Посты: /v1/posts/* (лайки, комментарии, жалобы), Истории: /v1/stories/*, accounts — закрытый аккаунт, persona_links — мост (читает только core/identity), Лента — без своих таблиц, Группы таблиц: ядро, комнаты, мост, посты/истории (+6 more)

### Community 44 - "Группа 44"
Cohesion: 0.13
Nodes (14): engines, node, name, packageManager, private, scripts, check, db:seed (+6 more)

### Community 45 - "features/rooms/moderation.ts"
Cohesion: 0.09
Nodes (29): reportToAdmins(), setPersonalMute(), startVote(), clockOptions, dayOptions, isInFuture(), kickButtonTitle(), kickFor() (+21 more)

### Community 46 - "Группа 46"
Cohesion: 0.20
Nodes (8): listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported, Call, CallParticipant, CallStatus

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (62): AdType, AdFilters, applyFilters(), asksAudienceIn(), countActive(), districtOf(), emptyFilters(), FILTER_CATEGORIES (+54 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.05
Nodes (61): notBlockedWith(), idParam, registerFriendsRoutes(), accountOf(), me(), allows(), areFriends(), befriend() (+53 more)

### Community 50 - "eventsView.ts"
Cohesion: 0.16
Nodes (14): share(), EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL, eventDay(), EventGroup, EventGroupKey, eventLine(), eventTime() (+6 more)

### Community 51 - "useNotifications"
Cohesion: 0.19
Nodes (10): getNotifications(), getUnreadCount(), markNotificationsRead(), useUnreadSync(), readAll(), useNotifications(), more(), adjustUnreadCount() (+2 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "VoiceHome.tsx"
Cohesion: 0.11
Nodes (30): VoiceScreen(), NickEditor(), styles, useNow(), buzz(), styles, VoiceHome(), join() (+22 more)

### Community 54 - "shared/src/core/errors.ts"
Cohesion: 0.29
Nodes (6): ERROR_CODES, ErrorCode, ErrorParams, errorParamsSchema, ErrorResponse, errorResponseSchema

### Community 55 - "auth.ts"
Cohesion: 0.05
Nodes (38): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AccountResponse, accountResponseSchema, ageOn(), AuthPasswordLoginRequest (+30 more)

### Community 56 - "friends.ts"
Cohesion: 0.11
Nodes (17): Audience, AUDIENCES, audienceSchema, EndSessionsResponse, friendItemSchema, FriendRequests, FriendshipResponse, FRIENDSHIPS (+9 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.06
Nodes (52): AdForm(), pickPhotos(), publish(), styles, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS (+44 more)

### Community 59 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 60 - "call.tsx"
Cohesion: 0.08
Nodes (27): JoinState, Room(), RoomFrame(), RoomNote(), RoomScreen(), styles, Unsupported(), castBallot() (+19 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.06
Nodes (40): Gif, searchTestGifs(), splitColumns(), TEST_GIFS, test(), fetchGifs(), GIPHY_KEY, GiphyImage (+32 more)

### Community 65 - "StoryEditor"
Cohesion: 0.21
Nodes (12): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+4 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "forum-topic.tsx"
Cohesion: 0.11
Nodes (29): ForumTopicScreen(), back(), remove(), styles, PhotoViewer(), BubbleAttachments(), blockedMessage(), participantsLine() (+21 more)

### Community 69 - "v"
Cohesion: 0.19
Nodes (52): c(), $a(), Ad(), Bd(), Cd(), Cf(), Df(), Dg() (+44 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.08
Nodes (37): Bf(), de(), $h(), Hd(), he(), Id(), Lg(), Ph() (+29 more)

### Community 82 - "JobForm.tsx"
Cohesion: 0.10
Nodes (32): NewAd_job(), NewAd_service(), NewTopicScreen(), FilterSheet(), FIELD_HEIGHT, FloatingField(), CheckLine(), ChoiceRow() (+24 more)

### Community 83 - "ma"
Cohesion: 0.14
Nodes (41): Aa(), Ab(), ac(), ai(), bc(), $c(), Cb(), cc() (+33 more)

### Community 84 - "terrain.ts"
Cohesion: 0.10
Nodes (39): bounds, square, ModelPlace, CHURCH_VIEW, CORRIDOR2_VIEW, CORRIDOR_VIEW, CUBE_VIEW, DOORS (+31 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "stories/stories.ts"
Cohesion: 0.06
Nodes (31): stories, storyLayerMedia, storyReplies, storyViews, createPhotoStoryRequestSchema, createStoryReplyRequestSchema, createStoryRequestSchema, createTextStoryRequestSchema (+23 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "react-native"
Cohesion: 0.03
Nodes (117): EventsScreen(), styles, ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, listHeader() (+109 more)

### Community 90 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, scripts (+8 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.10
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "RentForm.tsx"
Cohesion: 0.09
Nodes (46): NewAd_rent(), AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+38 more)

### Community 93 - "PostReportCard.tsx"
Cohesion: 0.17
Nodes (21): banAccount(), unbanAccount(), ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), MAX_PREVIEW_PHOTOS, offenderBannedText() (+13 more)

### Community 94 - "la"
Cohesion: 0.10
Nodes (25): ag(), Bb(), Be(), bh(), ch(), Dc(), Ec(), Fc() (+17 more)

### Community 95 - "notifications/format.test.ts"
Cohesion: 0.33
Nodes (6): ACTIONS, notificationParts(), notificationText(), anna, NotificationItem, NotificationType

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 100 - "StoryEditor.tsx"
Cohesion: 0.09
Nodes (28): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Brush, BRUSH_LABEL, BRUSHES, Props, styles, BrushGlyph() (+20 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.11
Nodes (22): addForumMessage(), createForumTopic(), deleteForumTopic(), getForumThread(), setForumMessageLike(), attachmentPlaceholder(), attachmentsById, dropTopic() (+14 more)

### Community 102 - "ServiceForm.tsx"
Cohesion: 0.14
Nodes (26): asksAudience(), emptyServiceDraft(), Experience, EXPERIENCES, isServiceReady(), isServiceTouched(), Named, onlyOnline() (+18 more)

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
Nodes (26): getNotificationSettings(), saveNotificationSettings(), expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, notificationItemSchema (+18 more)

### Community 107 - "ChatListScreen.tsx"
Cohesion: 0.05
Nodes (48): ChatRoute(), GroupRoute(), MessagesScreen(), FeedScreen(), styles, ChatListScreen(), ChatRow(), styles (+40 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.13
Nodes (24): createStyles(), Orb(), useLoop(), RoomEntry(), handlePress(), styles, describeRooms(), RoomsStatus (+16 more)

### Community 110 - "FormKit.tsx"
Cohesion: 0.10
Nodes (30): LoginScreen(), submit(), styles, GENDERS, SignupScreen(), chain(), styles, Ymd (+22 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.11
Nodes (27): AddressField(), styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight() (+19 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.09
Nodes (18): Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps, PHOTO_ID (+10 more)

### Community 114 - "AttachmentParts.tsx"
Cohesion: 0.17
Nodes (22): send(), DraftStrip(), FileBadge(), FileCard(), RemoveButton(), styles, Attachment, attachmentId() (+14 more)

### Community 115 - "privacyApi.ts"
Cohesion: 0.20
Nodes (9): endOtherSessions(), getLoginHistory(), savePrivacy(), endSessionsResponseSchema, LoginEvent, loginHistorySchema, privacyResponseSchema, ProfilePrivacy (+1 more)

### Community 116 - "AdminScreen.tsx"
Cohesion: 0.14
Nodes (18): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+10 more)

### Community 117 - "signup.tsx"
Cohesion: 0.14
Nodes (22): ageOn(), displayNameOf(), emptySignupValues, formatDate(), nameError(), SignupErrors, SignupValues, student (+14 more)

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
Cohesion: 0.13
Nodes (17): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame, OrbitDot() (+9 more)

### Community 122 - "geo.ts"
Cohesion: 0.20
Nodes (16): isBlocked(), near(), Obstacle, walk(), Box, centroid(), closestOnSegment(), inPolygon() (+8 more)

### Community 123 - "features/forum/forum.ts"
Cohesion: 0.11
Nodes (22): react(), ForumRole, hasNew(), heat(), LIKE_REACTION, listeners, myReactions, popularToday() (+14 more)

### Community 124 - "ads/store.ts"
Cohesion: 0.16
Nodes (13): ads, now, typeOfAd(), ads, base, listeners, subscribe(), author() (+5 more)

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

### Community 132 - "VoiceMic.tsx"
Cohesion: 0.27
Nodes (6): MicIcon(), heartbeat(), Props, Ripple(), styles, VoiceMic()

### Community 134 - "StoryCamera.tsx"
Cohesion: 0.10
Nodes (25): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+17 more)

### Community 135 - "profileCache.ts"
Cohesion: 0.22
Nodes (12): DateParts, DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current, emit(), listeners (+4 more)

### Community 136 - "persona/service.ts"
Cohesion: 0.14
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 137 - "MessageBubble"
Cohesion: 0.17
Nodes (21): EventBlock(), FileBlock(), fmt(), GifBlock(), PhotoBlock(), tile(), StoryReplyBlock(), styles (+13 more)

### Community 138 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "admin.ts"
Cohesion: 0.11
Nodes (20): ADMIN_ACTION_LABEL, ADMIN_ACTIONS, ADMIN_PAGE_SIZE, AdminAccountBanRequest, adminAccountBanRequestSchema, AdminAction, AdminLogEntry, adminLogEntrySchema (+12 more)

### Community 141 - "settingsContent.ts"
Cohesion: 0.10
Nodes (14): APP_RATE_URL, AUDIENCE_CHOICES, AudienceChoice, Doc, FAQ, HELP_TOPICS, HelpTopic, SOCIALS (+6 more)

### Community 142 - "types.ts"
Cohesion: 0.20
Nodes (9): campus, Building, BuildingKind, CampusData, Flat, Green, MainPart, Pitch (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "stories/api.ts"
Cohesion: 0.15
Nodes (12): deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story, pickGif(), remove() (+4 more)

### Community 146 - "weekSchedule.ts"
Cohesion: 0.19
Nodes (10): now, DayGroup, dayLabel(), dayOptions, daysBetween(), formatClock(), groupSlotsByDay(), startOfDay() (+2 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 148 - "compose.tsx"
Cohesion: 0.11
Nodes (30): ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), publish(), takePhoto(), Picked (+22 more)

### Community 149 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 151 - "features/events/events.ts"
Cohesion: 0.19
Nodes (10): EVENT_FILTERS, EventFilter, formatEventDate(), formatEventDay(), pad(), list, now, UniEvent (+2 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "AboutBody.tsx"
Cohesion: 0.21
Nodes (12): AboutBody(), share(), styles, APP_BUILD, APP_VERSION, appAbout(), appMadeFor(), appName() (+4 more)

### Community 155 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 156 - "src/events/events.ts"
Cohesion: 0.14
Nodes (13): CreateEventRequest, EVENT_AVATARS_MAX, EVENT_DESCRIPTION_MAX, EVENT_ORGANIZER_MAX, EVENT_PLACE_MAX, EVENT_SEARCH_MAX, EVENT_TITLE_MAX, eventCategorySchema (+5 more)

### Community 159 - "src/index.ts"
Cohesion: 0.03
Nodes (74): blockUser(), getMyLike(), likedContext(), likedHref(), ProfileRef, badCursor(), escapeLike(), matchOf() (+66 more)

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
Cohesion: 0.50
Nodes (3): Перевод интерфейса, Проверка, Тексты

### Community 173 - "TabBar.tsx"
Cohesion: 0.08
Nodes (29): TAB_BAR, CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon(), ItemProps, LABELS, styles (+21 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 175 - "events/api.ts"
Cohesion: 0.17
Nodes (8): attendEvent(), getEvents(), unattendEvent(), toggle(), EventResponse, eventResponseSchema, EventsResponse, eventsResponseSchema

### Community 177 - "PushSetup.tsx"
Cohesion: 0.32
Nodes (9): key(), readDevice(), sessionMark(), writeDevice(), safePushPath(), PushSetup(), enable(), usePushTaps() (+1 more)

### Community 178 - "registration.ts"
Cohesion: 0.23
Nodes (8): submit(), parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), fromIsoDate(), toIsoDate(), Signup

### Community 181 - "admin/api.test.ts"
Cohesion: 0.18
Nodes (9): banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), removeReportedRecord(), author, postReport, roomReport (+1 more)

### Community 182 - "chat.ts"
Cohesion: 0.30
Nodes (8): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, sameDay(), Reply, Topic

### Community 183 - "useSignedIn"
Cohesion: 0.03
Nodes (131): FriendsOfScreen(), action(), add(), setFriendship(), State, styles, NotificationsRoute(), ProfileEditScreen() (+123 more)

### Community 185 - "EventCover.ts"
Cohesion: 0.35
Nodes (9): cache, chunk(), crc32(), crcTable, testPhoto(), u32(), zlibStored(), coverUri() (+1 more)

### Community 188 - "friends/api.ts"
Cohesion: 0.20
Nodes (9): getFriendRequests(), getFriends(), getMentionable(), getProfileFriends(), friendRequestsSchema, Friendship, friendshipResponseSchema, friendsListSchema (+1 more)

### Community 190 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 191 - "devSessions.ts"
Cohesion: 0.10
Nodes (30): expo-secure-store@~58.0.3, byCode(), devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record (+22 more)

### Community 195 - "useLikes"
Cohesion: 0.47
Nodes (5): getMyLikes(), keyOf(), useLikes(), drop(), more()

### Community 196 - "MediaScreen"
Cohesion: 0.28
Nodes (5): MediaRoute(), duration(), MediaScreen(), monthTitle(), PhotoPager()

### Community 197 - "thread.test.ts"
Cohesion: 0.29
Nodes (4): buildThread(), together(), sameDay(), NOW

### Community 198 - "pages.tsx"
Cohesion: 0.25
Nodes (5): DocPage(), WhatsNewPage(), PageDef, PAGES, DOCS

### Community 201 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 202 - "patchTopic"
Cohesion: 0.29
Nodes (4): deleteForumMessage(), setForumBest(), setForumTopicLike(), patchTopic()

### Community 204 - "profile/links.test.ts"
Cohesion: 0.53
Nodes (4): FACULTIES, Faculty, filterFaculties(), shortFaculty()

### Community 206 - "banText.ts"
Cohesion: 0.73
Nodes (4): banDateText(), banDateTimeText(), pausedBodyText(), pausedUntilText()

### Community 208 - "security-reviewer.md"
Cohesion: 0.40
Nodes (4): Итог, Общие правила (для всех агентов бэкенда), Устройство проекта, Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 209 - "Перед запуском"
Cohesion: 0.50
Nodes (3): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Перед запуском

### Community 210 - "Ib"
Cohesion: 1.00
Nodes (3): $b(), Ib(), Nf()

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1773 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **65 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `dateFormat`, `FullCatalogHome.tsx`, `VoiceMic.tsx`, `SellForm.tsx`, `showToast`, `StoryCamera.tsx`, `PrivacyBody.tsx`, `MessageBubble`, `components.tsx`, `sort.ts`, `settingsContent.ts`, `lib/push.ts`, `stories/api.ts`, `weekSchedule.ts`, `StoryOverlayView.tsx`, `compose.tsx`, `AdDetailParts.tsx`, `BirthDatePicker`, `features/events/events.ts`, `Comments.tsx`, `AccountPages.tsx`, `AboutBody.tsx`, `ZoomPage`, `request`, `icons.tsx`, `src/index.ts`, `ha`, `features/rooms/moderation.ts`, `Группа 46`, `FilterSheet.tsx`, `TabBar.tsx`, `PushSetup.tsx`, `registration.ts`, `eventsView.ts`, `VoiceHome.tsx`, `chat.ts`, `useSignedIn`, `ads.ts`, `call.tsx`, `demoComments.ts`, `devSessions.ts`, `StoryEditor`, `forum-topic.tsx`, `MediaScreen`, `pages.tsx`, `banText.ts`, `draco_wasm_wrapper.js`, `JobForm.tsx`, `ma`, `AvatarCropper.tsx`, `react-native`, `RentForm.tsx`, `PostReportCard.tsx`, `notifications/format.test.ts`, `StoryEditor.tsx`, `forum/store.ts`, `ServiceForm.tsx`, `JobForm.tsx`, `ChatListScreen.tsx`, `VoiceMenu.tsx`, `FormKit.tsx`, `AddressField.tsx`, `AttachmentParts.tsx`, `AdminScreen.tsx`, `signup.tsx`, `Emblem.tsx`, `features/forum/forum.ts`?**
  _High betweenness centrality (0.221) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dateFormat` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `ha()` connect `ha` to `v`, `draco_wasm_wrapper.js`, `Ib`, `ma`, `draco_decoder.js`, `la`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._