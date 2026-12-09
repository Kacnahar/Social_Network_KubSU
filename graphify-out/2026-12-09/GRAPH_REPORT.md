# Graph Report - Social_Network_KubSU  (2026-12-09)

## Corpus Check
- 755 files · ~780,257 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6858 nodes · 22564 edges · 242 communities (184 shown, 58 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 649 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `a798cc93`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dateFormat
- moderation/service.ts
- forum-section.tsx
- dependencies
- chat.ts
- messages/messages.ts
- features/forum/forum.ts
- i18n/index.ts
- app.ts
- eventsView.ts
- DiskMediaStorage
- admin.ts
- modules/ads/service.ts
- ref_vitest
- t
- posts/service.ts
- ServiceForm.tsx
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- showToast
- AdDetailScreen.tsx
- forum/service.ts
- uploadMedia
- auth.ts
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
- ParticipantList.tsx
- FilterSheet.tsx
- Группа 48
- persona/service.ts
- posts/api.test.ts
- call.tsx
- Группа 52
- usePersona.ts
- attachments.ts
- icons.tsx
- notifications/service.ts
- Группа 57
- ads.ts
- JobForm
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
- adDetail.test.ts
- ma
- terrain.ts
- AvatarCropper.tsx
- messages/service.ts
- resources.ts
- draco_decoder.js
- sort.ts
- FriendsScreen
- Map3DScreen.tsx
- SellForm.tsx
- mocks/voice.ts
- c
- notifications.ts
- build_campus.py
- W
- Scene.tsx
- createGifsRuProvider
- useComments
- forum/store.ts
- filters.test.ts
- persona.ts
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
- filters.ts
- schema/events.ts
- createRedisBus
- signupForm.ts
- core.ts
- prefs.ts
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- request
- Проверка приложения и бэкенда — 2026-12-07
- createWasm
- ExceptionInfo
- north_a_frame
- dogleg
- places.ts
- A
- EditProfile.tsx
- ref_zod
- useReduceMotion
- StoryEditor
- withOwnMonths
- rent.ts
- FullCatalogHome.tsx
- friends/testData.ts
- stories/stories.ts
- PrivacyBody.tsx
- VoiceBar.tsx
- 3D-карта: какие фото нужны
- stairs
- devDependencies
- coverPlaceholder.ts
- korp_l
- Props
- demoEvents.ts
- TimeWheels.tsx
- StoryControls.tsx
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
- favorites.ts
- editAd.ts
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- inPolygon
- likes.ts
- Английский: словарь терминов
- Армянский: словарь терминов
- scripts
- TabBar.tsx
- design-fixer-small.md
- Options
- react-native-svg
- useColors
- i18n.test.mjs
- messages/api.ts
- VoiceMenu.tsx
- ads/store.ts
- Props
- schema/messages.ts
- StoryTextComposer.tsx
- VoiceView
- Props
- QuickAction
- schema/forum.ts
- schema/stories.ts
- devSessions.ts
- Props
- weekSchedule.ts
- CircleProps
- matchesAdFilters
- BirthDatePicker
- CodeFieldProps
- ConfirmDialogProps
- verification.ts
- schema/ads.ts
- Props
- storyBackgrounds.ts
- mergeFirstPage.test.ts
- createLatestSaver
- Feed
- ZoomPage
- drizzle-kit
- buildTree
- Перед запуском
- pg
- Props
- Props
- profile/links.test.ts
- scheduleExample.ts
- Props
- setup
- Props
- sortAdsData
- zoneProps
- Props
- gif/gifs.ts
- Props
- chain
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
- Props
- security-reviewer.md
- LatestSaver
- Props
- commentGifs.ts
- relativeTime.test.ts
- ProfileFormProps
- Orb.tsx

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
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Лимиты запросов — перенести в Redis` --references--> `hitLimit()`  [INFERRED]
  docs/PRE_LAUNCH.md → apps/server/src/core/limits.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (242 total, 58 thin omitted)

### Community 0 - "dateFormat"
Cohesion: 0.10
Nodes (31): ACCOUNT_BAN_DAY_OPTIONS, BAN_DAY_OPTIONS, blockedUntilText(), dayOptions(), logSubline(), MAX_PREVIEW_PHOTOS, offenderBannedText(), photoPreview() (+23 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.06
Nodes (43): leaveRoom(), applyPassedVote(), castBallot(), countBallots(), expireDueVotes(), getRoomState(), loadOpenRoom(), ModerationDeps (+35 more)

### Community 2 - "forum-section.tsx"
Cohesion: 0.08
Nodes (35): ForumScreen(), openSection(), ForumSectionScreen(), styles, styles, ForumTopicScreen(), back(), remove() (+27 more)

### Community 3 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, drizzle-orm@^0.45.4, @electric-sql/pglite@^0.5.17, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, @fastify/websocket@^11.3.8 (+10 more)

### Community 4 - "chat.ts"
Cohesion: 0.15
Nodes (16): buildChat(), ChatItem, dayLabel(), dayStart(), GROUP_MINUTES, sameDay(), askDelete(), buildThread() (+8 more)

### Community 5 - "messages/messages.ts"
Cohesion: 0.03
Nodes (74): attachmentRef, CANNOT_WRITE_REASONS, CannotWriteReason, cannotWriteReasonSchema, ClientEvent, clientEventSchema, Conversation, CONVERSATIONS_PAGE_SIZE (+66 more)

### Community 6 - "features/forum/forum.ts"
Cohesion: 0.07
Nodes (33): react(), countdown(), DEFAULT_LIFETIME, FORUM_CATEGORIES, ForumCategory, ForumRole, hasNew(), heat() (+25 more)

### Community 7 - "i18n/index.ts"
Cohesion: 0.03
Nodes (124): AdStatsRoute(), ComposeScreen(), Picked, styles, State, styles, ProfileEditScreen(), ProfileSetupScreen() (+116 more)

### Community 8 - "app.ts"
Cohesion: 0.05
Nodes (44): AppDeps, buildApp(), errorBody(), ErrorText, FILE_TOO_LARGE, FILE_TYPE, INTERNAL, isUploadRoute() (+36 more)

### Community 9 - "eventsView.ts"
Cohesion: 0.11
Nodes (26): share(), coverSeed(), EVENT_FILTER_OPTIONS, EVENT_GROUP_LABEL, eventDay(), EventGroup, EventGroupKey, eventLine() (+18 more)

### Community 11 - "admin.ts"
Cohesion: 0.06
Nodes (40): banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports(), listRoomReports() (+32 more)

### Community 12 - "modules/ads/service.ts"
Cohesion: 0.06
Nodes (44): fileContentReport(), ReportTarget, idParam, listQuerySchema, pageQuerySchema, registerAdsRoutes(), accountOf(), statsQuerySchema (+36 more)

### Community 13 - "ref_vitest"
Cohesion: 0.01
Nodes (160): newPost(), newReportedPost(), sourceFiles(), serverDir, Config, DEV_EMAIL_ENCRYPTION_KEY, envSchema, flag (+152 more)

### Community 14 - "t"
Cohesion: 0.04
Nodes (77): EventsScreen(), styles, openFile(), takePhoto(), loadMore(), share(), enterAsGuest(), Group (+69 more)

### Community 15 - "posts/service.ts"
Cohesion: 0.03
Nodes (96): getFeed(), post, isBlockedEitherWay(), unlessBlocked(), userNotFound(), validationError(), canSeeContent(), privateAccount() (+88 more)

### Community 16 - "ServiceForm.tsx"
Cohesion: 0.08
Nodes (42): NewAd_service(), NewTopicScreen(), CheckLine(), ChoiceRow(), DescriptionField(), FieldHint(), FormScreen(), askLeave() (+34 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "showToast"
Cohesion: 0.03
Nodes (99): create(), ChatRoute(), MessagesScreen(), MediaRoute(), NotificationsRoute(), run(), unblockUser(), markUnblocked() (+91 more)

### Community 20 - "AdDetailScreen.tsx"
Cohesion: 0.09
Nodes (33): MyAdsRoute(), run(), adsCountText(), sinceText(), ActionButton(), AmenityGrid(), Badges(), BottomBar() (+25 more)

### Community 21 - "forum/service.ts"
Cohesion: 0.04
Nodes (87): blockSidesOf(), hasBlocked(), notBlockedBy(), loadAuthors(), Headers, Person, channelOf(), Envelope (+79 more)

### Community 22 - "uploadMedia"
Cohesion: 0.08
Nodes (27): addAssets(), cancel(), close(), pickFromGallery(), publish(), photoIdsFor(), uploadAttachment(), sendMessage() (+19 more)

### Community 23 - "auth.ts"
Cohesion: 0.04
Nodes (47): AccountDeleteRequest, accountDeleteRequestSchema, AccountDeleteStartRequest, accountDeleteStartRequestSchema, AccountResponse, accountResponseSchema, ageOn(), AuthPasswordLoginRequest (+39 more)

### Community 24 - "VoiceHome.tsx"
Cohesion: 0.10
Nodes (27): ForgotPasswordScreen(), message(), save(), sendCode(), styles, LoginScreen(), byCode(), submit() (+19 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.03
Nodes (136): AccountStanding, dateFormat, deleteAccount(), forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), changePassword() (+128 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.07
Nodes (49): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+41 more)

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
Nodes (49): SettingsScreen(), styles, ThemeBody(), line(), MoonGlyph(), styles, SunGlyph(), WelcomeCorner() (+41 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (67): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+59 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.06
Nodes (49): purgeExpiredMailChanges(), purgeOldResetAttempts(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), notifySafely(), purgeOldNotifications() (+41 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "src/ads/ads.ts"
Cohesion: 0.05
Nodes (37): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_LIFETIME_DAYS, AD_PHOTOS_LIMIT (+29 more)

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
Cohesion: 0.11
Nodes (31): changePassword(), finishPasswordSetup(), getOwnEmail(), OwnMail, startAccountDeletion(), startEmailChange(), startPasswordSetup(), verifyEmailChange() (+23 more)

### Community 46 - "ParticipantList.tsx"
Cohesion: 0.09
Nodes (18): Node(), NodeProps, ParticipantList(), Props, SPRING, Stage(), styles, Wave() (+10 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.08
Nodes (50): asksAudienceIn(), countActive(), emptyFilters(), FILTER_CATEGORIES, FilterCategory, filterCategoryOf(), FilterGroup, groupKey() (+42 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "persona/service.ts"
Cohesion: 0.16
Nodes (16): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+8 more)

### Community 50 - "posts/api.test.ts"
Cohesion: 0.07
Nodes (25): deleteComment(), deletePost(), getPost(), getProfilePosts(), likePost(), reportComment(), reportPost(), author (+17 more)

### Community 51 - "call.tsx"
Cohesion: 0.06
Nodes (51): JoinState, Room(), RoomFrame(), RoomNote(), RoomScreen(), styles, Unsupported(), castBallot() (+43 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "usePersona.ts"
Cohesion: 0.40
Nodes (3): getPersona(), PersonaState, usePersona()

### Community 54 - "attachments.ts"
Cohesion: 0.14
Nodes (20): attachmentId(), ATTACHMENTS_MAX, EXT, FILE_KIND_LABEL, FILE_MAX_BYTES, FILE_TYPES, fileAttachment(), FileKind (+12 more)

### Community 55 - "icons.tsx"
Cohesion: 0.03
Nodes (124): styles, Placeholder(), styles, MyProfileScreen(), styles, AdPhoto(), SectionIcon(), styles (+116 more)

### Community 56 - "notifications/service.ts"
Cohesion: 0.05
Nodes (64): notBlockedWith(), idParam, registerFriendsRoutes(), accountOf(), me(), allows(), areFriends(), befriend() (+56 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.05
Nodes (48): SectionScreen(), AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX, AD_FILTERS, AD_PHOTOS_MAX, AD_PRICE_MAX, AD_SECTIONS (+40 more)

### Community 59 - "JobForm"
Cohesion: 0.12
Nodes (21): NewAd_job(), AddressField(), Collapsible(), contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink() (+13 more)

### Community 60 - "@app/shared@workspace:*"
Cohesion: 0.33
Nodes (4): @app/shared@workspace:*, zod@^4.0.0, @app/shared, zod

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 65 - "profileCache.ts"
Cohesion: 0.17
Nodes (13): DateParts, fromIsoDate(), toIsoDate(), DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current (+5 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "lib/api.ts"
Cohesion: 0.06
Nodes (43): ApiError, authGuest(), checkUsername(), fetchHealth(), getMyProfile(), getProfileById(), getPushConfig(), logout() (+35 more)

### Community 69 - "v"
Cohesion: 0.14
Nodes (59): $a(), Ab(), Ad(), ai(), Bb(), Bd(), Cb(), Cd() (+51 more)

### Community 81 - "draco_wasm_wrapper.js"
Cohesion: 0.09
Nodes (30): Bf(), de(), he(), Ph(), Yh(), B(), C(), D() (+22 more)

### Community 82 - "adDetail.test.ts"
Cohesion: 0.25
Nodes (8): ads, now, typeOfAd(), author(), base, fixtureAds(), hoursAgo(), photos()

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
Nodes (81): cleanFileName(), nameForType(), TYPE_EXTENSIONS, BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus, Person (+73 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "sort.ts"
Cohesion: 0.18
Nodes (8): DEFAULT_SORT, SORT_OPTIONS, Sortable, SortMode, sortPeople(), names(), PEOPLE, FriendItem

### Community 90 - "FriendsScreen"
Cohesion: 0.11
Nodes (16): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), listHeader(), tabLabel(), FriendsOfScreen() (+8 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.09
Nodes (26): BODY_RADIUS, Controls, createControls(), EYE_HEIGHT, FOV, MapMode, WALK_SPEED, clamp() (+18 more)

### Community 92 - "SellForm.tsx"
Cohesion: 0.13
Nodes (25): NewAd_sell(), CategorySheet(), back(), choose(), go(), categoryLabel(), digitsOf(), emptySellDraft() (+17 more)

### Community 93 - "mocks/voice.ts"
Cohesion: 0.12
Nodes (16): ADJECTIVES, ANCHOR, ANIMALS, at(), formatClock(), formatCountdown(), listeners, MOCK_ONLINE (+8 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications.ts"
Cohesion: 0.07
Nodes (33): getNotifications(), getNotificationSettings(), markNotificationsRead(), saveNotificationSettings(), useNotifications(), more(), eventPath(), expoTokenSchema (+25 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.11
Nodes (25): friction(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+17 more)

### Community 99 - "createGifsRuProvider"
Cohesion: 0.46
Nodes (6): createGifsRuProvider(), call(), load(), login(), tokenOf(), tokenExpiry()

### Community 100 - "useComments"
Cohesion: 0.18
Nodes (17): getCommentReplies(), getComments(), setCommentLike(), flatten(), merge(), remember(), rootOf(), useComments() (+9 more)

### Community 101 - "forum/store.ts"
Cohesion: 0.05
Nodes (43): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), getForumTopics() (+35 more)

### Community 102 - "filters.test.ts"
Cohesion: 0.13
Nodes (17): AdData, AdFiltersData, adFiltersSchema, countActiveFilters(), emptyAdFilters(), fold(), matchesAdQuery(), selectFilterCategory() (+9 more)

### Community 103 - "persona.ts"
Cohesion: 0.50
Nodes (3): roomPersonaResponseSchema, SetNicknameRequest, setNicknameRequestSchema

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.04
Nodes (49): endOtherSessions(), endSessionById(), getLoginHistory(), getSessions(), dateOnlySchema, AccountSession, accountSessionSchema, AccountSessionsResponse (+41 more)

### Community 107 - "messages/live.ts"
Cohesion: 0.09
Nodes (22): getUnread(), socketUrl(), clearTyping(), connect(), connected, handle(), Listener, listeners (+14 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "features/events/events.ts"
Cohesion: 0.19
Nodes (15): EventRow(), styles, EVENT_FILTERS, EventFilter, filterEvents(), formatEventDate(), formatEventDay(), pad() (+7 more)

### Community 110 - "StoryCamera"
Cohesion: 0.19
Nodes (15): AnimatedCircle, StoryCamera(), onCaptureLongPress(), onCapturePress(), onCaptureRelease(), shoot(), startVideo(), stopVideo() (+7 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.14
Nodes (23): styles, AddressData, AddressIndex, buildIndex(), districtOf(), getAddressIndex(), highlight(), IndexedStreet (+15 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.09
Nodes (18): expo-haptics@~58.0.8, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps (+10 more)

### Community 114 - "filters.ts"
Cohesion: 0.13
Nodes (14): AdSortId, ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, asksAudienceIn(), FILTER_CATEGORY_IDS (+6 more)

### Community 115 - "schema/events.ts"
Cohesion: 0.17
Nodes (11): id(), time(), profiles, eventAttendees, eventReminders, events, commentLikes, postComments (+3 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signupForm.ts"
Cohesion: 0.10
Nodes (31): GENDERS, submit(), styles, parseSignupRole(), SIGNUP_STEPS, SignupRole, toSignup(), ageOn() (+23 more)

### Community 118 - "core.ts"
Cohesion: 0.08
Nodes (17): ACCOUNT_CODE_PURPOSES, accountCodes, contentReports, emailChangeCodes, friendships, loginEvents, notificationActors, notifications (+9 more)

### Community 119 - "prefs.ts"
Cohesion: 0.20
Nodes (13): cache, emit(), listeners, load(), loaded, setPref(), storageKey(), subscribe() (+5 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.13
Nodes (15): centroid(), CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph() (+7 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.13
Nodes (16): line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Frame, OrbitDot(), OrbitDotProps (+8 more)

### Community 122 - "geo.ts"
Cohesion: 0.13
Nodes (19): isBlocked(), near(), Obstacle, obstacleOf(), walk(), Box, boxOf(), closestOnSegment() (+11 more)

### Community 123 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, db:seed, db:studio, dev, events:demo, start, test, typecheck

### Community 124 - "request"
Cohesion: 0.05
Nodes (41): AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds(), getAdStats(), getFavorites() (+33 more)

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

### Community 130 - "places.ts"
Cohesion: 0.15
Nodes (15): campus, pointsOf(), Indoor, indoor, maps, MiniMap, near(), onMiniMap() (+7 more)

### Community 132 - "EditProfile.tsx"
Cohesion: 0.04
Nodes (70): RoleIcon(), styles, COURSES, EditProfile(), goTo(), submit(), toBirth(), ErrorLine() (+62 more)

### Community 133 - "ref_zod"
Cohesion: 0.03
Nodes (85): getMyLike(), Group, Message, Person, cursorQuery, idParam, registerBlocksRoutes(), accountOf() (+77 more)

### Community 134 - "useReduceMotion"
Cohesion: 0.05
Nodes (59): styles, TypingIndicator(), GifSheet(), Gif, styles, TypingDots(), Circle(), storyTextColor() (+51 more)

### Community 135 - "StoryEditor"
Cohesion: 0.16
Nodes (14): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+6 more)

### Community 137 - "rent.ts"
Cohesion: 0.08
Nodes (50): NewAd_rent(), AdType, AdView, buildAdView(), filled(), label(), labels(), money() (+42 more)

### Community 138 - "FullCatalogHome.tsx"
Cohesion: 0.09
Nodes (36): CatalogScreen(), styles, AdRow(), AdRowProps, styles, Ad, formatAdPrice(), useAdsSearch() (+28 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.24
Nodes (11): FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW, Person (+3 more)

### Community 140 - "stories/stories.ts"
Cohesion: 0.05
Nodes (37): createPhotoStoryRequestSchema, CreateStoryReplyInput, CreateStoryReplyRequest, createStoryReplyRequestSchema, CreateStoryRequest, createStoryRequestSchema, createTextStoryRequestSchema, itemId (+29 more)

### Community 141 - "PrivacyBody.tsx"
Cohesion: 0.04
Nodes (86): ItemBody(), getBlocked(), AboutBody(), share(), DocPage(), SocialsPage(), styles, WhatsNewPage() (+78 more)

### Community 142 - "VoiceBar.tsx"
Cohesion: 0.23
Nodes (9): describeRooms(), RoomsStatus, now, SlotsState, useSlots(), styles, VoiceBar(), Glass() (+1 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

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
Cohesion: 0.21
Nodes (12): clampTime(), dayLabel(), pad(), Props, startOfDay(), styles, TimeWheels(), set() (+4 more)

### Community 151 - "StoryControls.tsx"
Cohesion: 0.21
Nodes (13): react-native-gesture-handler@~3.3.0, CHROME_DIM, clamp01(), ColorRow(), HueSlider(), set(), PaletteGlyph(), PaletteModal() (+5 more)

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "JobForm.tsx"
Cohesion: 0.14
Nodes (27): EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobReady(), isJobTouched(), JOB_ADDRESS_MAX, JOB_COMPANY_MAX (+19 more)

### Community 155 - "commentThreads.ts"
Cohesion: 0.22
Nodes (8): ancestorsOf(), MAX_DEPTH, parentOfComment(), parents, REPLIES_SHOWN, TreeNode, visibleReplies(), withoutBlocked()

### Community 156 - "src/events/events.ts"
Cohesion: 0.05
Nodes (37): attendEvent(), getEvent(), getEvents(), removeEventReminder(), setEventReminder(), unattendEvent(), toggle(), EventsState (+29 more)

### Community 159 - "events/service.ts"
Cohesion: 0.09
Nodes (36): idParam, registerEventsRoutes(), accountOf(), admin(), tapper(), alreadyOver(), checkCover(), checkDates() (+28 more)

### Community 160 - "design-screen.md"
Cohesion: 0.33
Nodes (5): Границы, Общие правила (обязательны), Перед работой, Проверка перед отчётом, Что ты делаешь

### Community 162 - "favorites.ts"
Cohesion: 0.31
Nodes (7): setFavorite(), listeners, pending, subscribe(), toggleFavorite(), useIsFavorite(), adsChanged

### Community 163 - "editAd.ts"
Cohesion: 0.28
Nodes (11): phoneDigitsOf(), contactForServer(), contactOf(), jobDraftOf(), rentDraftOf(), sellDraftOf(), serviceDraftOf(), text() (+3 more)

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

### Community 169 - "likes.ts"
Cohesion: 0.23
Nodes (8): getMyLikes(), keyOf(), useLikes(), drop(), more(), likedContext(), likedHref(), LikedItem

### Community 170 - "Английский: словарь терминов"
Cohesion: 0.50
Nodes (3): Английский: словарь терминов, Общие правила, Термины

### Community 171 - "Армянский: словарь терминов"
Cohesion: 0.50
Nodes (3): Армянский: словарь терминов, Общие правила, Термины

### Community 172 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 173 - "TabBar.tsx"
Cohesion: 0.08
Nodes (29): TabsLayout(), unstable_settings, TAB_BAR, TabBarSpaceProvider(), CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+21 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 176 - "react-native-svg"
Cohesion: 0.20
Nodes (10): react-native-reanimated@4.7.1, react-native-svg@15.16.0, Glyph(), StoryTrash(), styles, TRASH_SIZE, TrashAnim, useTrashAnimation() (+2 more)

### Community 177 - "useColors"
Cohesion: 0.02
Nodes (175): AdScreen(), CHOICES, NewAdChooser(), styles, AdminRoute(), GROUPS, ScheduleScreen(), styles (+167 more)

### Community 178 - "i18n.test.mjs"
Cohesion: 0.25
Nodes (6): ALLOWED, codeFiles(), flatten(), load(), localesDir, src

### Community 179 - "messages/api.ts"
Cohesion: 0.07
Nodes (17): deleteMessage(), editMessage(), getMedia(), getMessages(), getMessagesUntil(), markRead(), page(), reactToMessage() (+9 more)

### Community 180 - "VoiceMenu.tsx"
Cohesion: 0.17
Nodes (15): RoomEntry(), handlePress(), styles, calendarDaysBetween(), dateOptions, formatMinutesLeft(), formatSlotStart(), formatTimeUntil() (+7 more)

### Community 181 - "ads/store.ts"
Cohesion: 0.11
Nodes (19): FavoritesRoute(), AdFilters, EMPTY, emptyFiltersForSearch, known, listeners, ListState, loadFavorites() (+11 more)

### Community 183 - "schema/messages.ts"
Cohesion: 0.18
Nodes (6): dmAttachments, dmConversations, dmHiddenMessages, dmMessages, dmParticipants, dmReactions

### Community 184 - "StoryTextComposer.tsx"
Cohesion: 0.08
Nodes (37): clamp01(), clampSize(), hsvToHex(), INK_PALETTE, isLight(), newItemId(), scaledFont(), sliderToValue() (+29 more)

### Community 185 - "VoiceView"
Cohesion: 0.31
Nodes (8): VoiceScreen(), buzz(), StudentVoice(), join(), onMic(), saveAndJoin(), VoiceHome(), VoiceView()

### Community 189 - "schema/forum.ts"
Cohesion: 0.20
Nodes (7): forumMessageAttachments, forumMessageLikes, forumMessages, forumTopicLikes, forumTopicPhotos, forumTopics, FORUM_CATEGORY_IDS

### Community 190 - "schema/stories.ts"
Cohesion: 0.20
Nodes (5): stories, storyLayerMedia, storyLikes, storyReplies, storyViews

### Community 191 - "devSessions.ts"
Cohesion: 0.11
Nodes (28): devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record, seedTestContent(), Store (+20 more)

### Community 193 - "weekSchedule.ts"
Cohesion: 0.29
Nodes (7): DayGroup, dayLabel(), dayOptions, daysBetween(), groupSlotsByDay(), startOfDay(), now

### Community 195 - "matchesAdFilters"
Cohesion: 0.38
Nodes (10): adDistrict(), groupKey(), has(), matchesAdFilters(), matchesCommon(), matchesHousing(), matchesItems(), matchesJobs() (+2 more)

### Community 196 - "BirthDatePicker"
Cohesion: 0.31
Nodes (9): BirthDatePicker(), change(), fix(), dateOf(), Wheel(), onScroll(), settle(), daysInMonth() (+1 more)

### Community 199 - "verification.ts"
Cohesion: 0.39
Nodes (6): badgeFaculty(), facultyBadgeFor(), isVerifiedStudent(), TEST_VERIFIED, Verification, verificationOf()

### Community 200 - "schema/ads.ts"
Cohesion: 0.22
Nodes (6): adContacts, adFavorites, adViews, mediaFiles, AD_TYPES, MessengerId

### Community 202 - "storyBackgrounds.ts"
Cohesion: 0.36
Nodes (5): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, STORY_TEXT_BGS, StoryTextBg

### Community 204 - "createLatestSaver"
Cohesion: 0.27
Nodes (5): createLatestSaver(), run(), merge(), Patch, setup()

### Community 206 - "ZoomPage"
Cohesion: 0.33
Nodes (4): dist(), ZoomPage(), settle(), tap()

### Community 208 - "buildTree"
Cohesion: 0.47
Nodes (6): buildTree(), own(), parentNode(), setDepth(), setMissing(), trueDepth()

### Community 209 - "Перед запуском"
Cohesion: 0.18
Nodes (10): Автопроверка на GitHub перед слиянием, Выключить всё «для разработки», Живые события личных сообщений — задать `REDIS_URL`, Индексы в базе для профиля и постов — сделано, Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Ограничить загрузку фото, Перед запуском (+2 more)

### Community 213 - "profile/links.test.ts"
Cohesion: 0.53
Nodes (4): FACULTIES, Faculty, filterFaculties(), shortFaculty()

### Community 214 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 216 - "setup"
Cohesion: 0.40
Nodes (5): photo(), setup(), call(), publish(), upload()

### Community 218 - "sortAdsData"
Cohesion: 0.60
Nodes (5): adComparablePrice(), sortAdsData(), byDate(), byPrice(), byTitle()

### Community 221 - "gif/gifs.ts"
Cohesion: 0.21
Nodes (11): loadMore(), onScroll(), appendGifs(), fromServerGif(), searchTestGifs(), ShownGif, splitColumns(), test() (+3 more)

### Community 227 - "lib/push.ts"
Cohesion: 0.11
Nodes (28): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), ACTIONS, notificationParts() (+20 more)

### Community 228 - "demoComments.ts"
Cohesion: 0.20
Nodes (8): rememberReply(), build(), DEMO_POST_AUTHOR, demoFields(), make(), minutesAgo(), people, useDemoComments()

### Community 229 - "Перевод интерфейса"
Cohesion: 0.50
Nodes (3): Перевод интерфейса, Проверка, Тексты

### Community 235 - "security-reviewer.md"
Cohesion: 0.50
Nodes (3): Итог, Общие правила (для всех агентов бэкенда), Что проверять (сначала изменения: `git diff main...HEAD` и незакоммиченное)

### Community 238 - "commentGifs.ts"
Cohesion: 0.29
Nodes (9): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+1 more)

### Community 248 - "Orb.tsx"
Cohesion: 0.38
Nodes (4): createStyles(), Orb(), OrbProps, useLoop()

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 2240 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **58 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `dateFormat`, `forum-section.tsx`, `chat.ts`, `EditProfile.tsx`, `features/forum/forum.ts`, `i18n/index.ts`, `useReduceMotion`, `rent.ts`, `FullCatalogHome.tsx`, `eventsView.ts`, `StoryEditor`, `PrivacyBody.tsx`, `VoiceBar.tsx`, `ServiceForm.tsx`, `showToast`, `AdDetailScreen.tsx`, `uploadMedia`, `TimeWheels.tsx`, `VoiceHome.tsx`, `StoryControls.tsx`, `JobForm.tsx`, `i18n/index.ts`, `favorites.ts`, `likes.ts`, `AccountPages.tsx`, `ParticipantList.tsx`, `FilterSheet.tsx`, `TabBar.tsx`, `useColors`, `persona/service.ts`, `call.tsx`, `messages/api.ts`, `VoiceMenu.tsx`, `attachments.ts`, `icons.tsx`, `StoryTextComposer.tsx`, `VoiceView`, `ads.ts`, `JobForm`, `devSessions.ts`, `weekSchedule.ts`, `BirthDatePicker`, `lib/api.ts`, `ZoomPage`, `ma`, `AvatarCropper.tsx`, `sort.ts`, `FriendsScreen`, `SellForm.tsx`, `gif/gifs.ts`, `c`, `mocks/voice.ts`, `lib/push.ts`, `forum/store.ts`, `features/events/events.ts`, `StoryCamera`, `AddressField.tsx`, `signupForm.ts`, `prefs.ts`, `Emblem.tsx`, `request`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dateFormat` be split into smaller, more focused modules?**
  _Cohesion score 0.10121457489878542 - nodes in this community are weakly interconnected._
- **Why does `ha()` connect `ha` to `v`, `draco_wasm_wrapper.js`, `ma`, `draco_decoder.js`, `c`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._