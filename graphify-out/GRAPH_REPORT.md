# Graph Report - Social_Network_KubSU  (2026-12-06)

## Corpus Check
- 715 files · ~665,176 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 2, .example 2, .wasm 1)

## Summary
- 6327 nodes · 21407 edges · 202 communities (154 shown, 48 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 645 edges (avg confidence: 0.85)
- Token cost: 0 input · 596,684 output

## Graph Freshness
- Built from commit: `2911c112`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- posts/api.ts
- moderation/service.ts
- FullCatalogHome.tsx
- dependencies
- ChatListScreen.tsx
- SellForm.tsx
- Comments.tsx
- t
- stories/stories.ts
- seed.ts
- Button
- withOwnMonths
- modules/ads/service.ts
- ref_vitest
- t
- StoryOverlayView.tsx
- src/ads/ads.ts
- Документы: запросы админки и аккаунта
- Приложение: настройки Expo
- StoryOverlayView.tsx
- roles.ts
- forum/service.ts
- AccountPages.tsx
- lib/api.test.ts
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
- profile/service.ts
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
- request
- Группа 52
- mocks/voice.ts
- ChatComposer.tsx
- profile.ts
- admin.ts
- Группа 57
- ads.ts
- profileCache.ts
- server/package.json
- Группа 61
- demoComments.ts
- Группа 63
- Группа 64
- lib/push.ts
- math
- build
- posts/api.test.ts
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
- app/friends.tsx
- likes.ts
- Map3DScreen.tsx
- JobForm.tsx
- commentThreads.ts
- c
- notifications.ts
- build_campus.py
- W
- Scene.tsx
- Props
- useComments
- src/forum/forum.ts
- filters.test.ts
- JobForm.tsx
- cone
- map3d-osm.mjs
- profile.ts
- showToast
- build-addresses.py
- VoiceMenu.tsx
- BlockedBody.tsx
- corridors
- AddressField.tsx
- StoryCanvas.tsx
- features/forum/forum.ts
- gif/gifs.ts
- createRedisBus
- signupForm.ts
- gifsru.ts
- AdDetailScreen.tsx
- MapChrome.tsx
- Emblem.tsx
- geo.ts
- scripts
- ads/api.ts
- filters.ts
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
- notifications/format.test.ts
- adDetail.ts
- matchesAdFilters
- friends/testData.ts
- StoryFlow
- PrivacyBody.tsx
- types.ts
- 3D-карта: какие фото нужны
- stairs
- MediaScreen.tsx
- devDependencies
- korp_l
- Props
- persona.ts
- createLiveKitGateway
- scripts
- callRuntimeCallbacks
- SessionContextValue
- icons.tsx
- ProfileForm.tsx
- eventsView.ts
- Props
- Shared
- client.ts
- design-screen.md
- PostWithCommentsProps
- Props
- Feed
- design-architect.md
- design-reviewer.md
- emscripten_realloc_buffer
- intArrayFromString
- AvatarPhoto
- useColors
- Английский: словарь терминов
- Армянский: словарь терминов
- Перевод интерфейса
- TabBar.tsx
- design-fixer-small.md
- Options
- StoryViewer
- Props
- setup
- sortAdsData
- RoomControlsProps
- scheduleExample.ts
- Props
- PersonaState
- chain
- Props
- Props
- QuickAction
- Props
- devSessions.ts
- BirthPicker.tsx
- CircleProps
- toastStore.ts
- CodeFieldProps
- ConfirmDialogProps
- ProfileFormProps
- LatestSaver
- src/index.ts
- Перед запуском
- Props
- Props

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
10. `ApiError` - 131 edges

## Surprising Connections (you probably didn't know these)
- `Как работать` --references--> `purgeUnusedMedia()`  [INFERRED]
  .claude/agents/db-architect.md → apps/server/src/maintenance.ts
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/tester.md → apps/server/src/testing.ts
- `Как делается часть: shared, сервер, тесты, приложение, браузер, документы` --semantically_similar_to--> `Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR`  [INFERRED] [semantically similar]
  docs/NIGHT_PLAN.md → CLAUDE.md
- `Как работать` --references--> `findProfileId()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/core/profile/service.ts
- `Как работать` --references--> `createTestContext()`  [INFERRED]
  .claude/agents/api-builder.md → apps/server/src/testing.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/features/ads/districts.ts -> apps/mobile/src/features/ads/rent.ts -> apps/mobile/src/features/ads/districts.ts`

## Hyperedges (group relationships)
- **Процесс совместной работы: старт, финиш, чужое, конфликты** — claude_collab, claude_task_start, claude_task_end, claude_hands_off, claude_conflicts, docs_roadmap_task_table [EXTRACTED 0.90]
- **Модули соцсети: комнаты, посты, лента, истории** — claude_mod_rooms, claude_mod_posts, claude_mod_feed, claude_mod_stories [EXTRACTED 0.95]
- **Три личности: аккаунт, профиль, персона комнат** — docs_data_model_accounts, docs_data_model_profiles, docs_data_model_personas, docs_data_model_bridge [EXTRACTED 0.95]

## Communities (202 total, 48 thin omitted)

### Community 0 - "posts/api.ts"
Cohesion: 0.05
Nodes (39): getFeed(), post, getCommentReplies(), commentsLiveUrl(), FINAL_CLOSE_CODES, parseLiveEvent(), useCommentEvents(), Call (+31 more)

### Community 1 - "moderation/service.ts"
Cohesion: 0.02
Nodes (100): clockOptions, dayOptions, isInFuture(), kickButtonTitle(), kickFor(), minutesLeft(), muteFor(), noVotesText() (+92 more)

### Community 2 - "FullCatalogHome.tsx"
Cohesion: 0.07
Nodes (48): CatalogScreen(), styles, AdRow(), formatAdPrice(), useAdsSearch(), AskGlyph(), BriefcaseGlyph(), ChatGlyph() (+40 more)

### Community 3 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, drizzle-orm@^0.45.4, expo-server-sdk@^8.0.0, fastify@^5.0.0, @fastify/cors@^11.0.0, @fastify/rate-limit@^11.3.0, livekit-server-sdk@^2.20.1, sharp@^0.35.5 (+8 more)

### Community 4 - "ChatListScreen.tsx"
Cohesion: 0.07
Nodes (40): searchable(), SearchScreen(), loadMore(), note(), State, styles, share(), State (+32 more)

### Community 5 - "SellForm.tsx"
Cohesion: 0.10
Nodes (37): NewAd_sell(), contactFields(), formatPhone(), isPhoneComplete(), Messenger, messengerLink(), MESSENGERS, parsePhoneInput() (+29 more)

### Community 6 - "Comments.tsx"
Cohesion: 0.05
Nodes (65): AdsMenuButton(), styles, AdsListData, FilterMultiRow(), InlineSelect(), MyAdItem, MyAdsScreen(), Row() (+57 more)

### Community 7 - "t"
Cohesion: 0.05
Nodes (76): AdminRoute(), AdminList(), AdminScreen(), ListProps, LogSection(), PostsSection(), RoomsSection(), Section (+68 more)

### Community 8 - "stories/stories.ts"
Cohesion: 0.07
Nodes (26): createPhotoStoryRequestSchema, createStoryReplyRequestSchema, createStoryRequestSchema, createTextStoryRequestSchema, itemId, place, Story, STORY_CAPTION_MAX (+18 more)

### Community 9 - "seed.ts"
Cohesion: 0.07
Nodes (15): ALLOWED, codeFiles(), flatten(), load(), localesDir, src, serverDir, DEV_PEOPLE (+7 more)

### Community 10 - "Button"
Cohesion: 0.05
Nodes (82): AdScreen(), ComposeScreen(), addAssets(), cancel(), close(), pickFromGallery(), takePhoto(), Picked (+74 more)

### Community 12 - "modules/ads/service.ts"
Cohesion: 0.11
Nodes (45): blockSidesOf(), adContacts, adFavorites, adViews, idParam, listQuerySchema, pageQuerySchema, registerAdsRoutes() (+37 more)

### Community 13 - "ref_vitest"
Cohesion: 0.02
Nodes (124): now, newPost(), newReportedPost(), sourceFiles(), loadConfig(), AccountStanding, dateFormat, isBanned() (+116 more)

### Community 14 - "t"
Cohesion: 0.05
Nodes (60): formatDate(), birthLine(), COURSES, EditProfile(), goTo(), toBirth(), ErrorLine(), FadeText() (+52 more)

### Community 15 - "StoryOverlayView.tsx"
Cohesion: 0.16
Nodes (12): DEFAULT_PHOTO, mono, OverlayCanvas(), PhotoBackdrop(), Placed(), script, serif, StrokeItem (+4 more)

### Community 16 - "src/ads/ads.ts"
Cohesion: 0.05
Nodes (35): AD_ADDRESS_LIMIT, AD_AREA_LIMIT, AD_COMPANY_LIMIT, AD_DESCRIPTION_LIMIT, AD_FLOOR_LIMIT, AD_JOB_PHOTOS_LIMIT, AD_LIFETIME_DAYS, AD_PHOTOS_LIMIT (+27 more)

### Community 17 - "Документы: запросы админки и аккаунта"
Cohesion: 0.09
Nodes (25): Админка: раздел «Комнаты» — только ники, «Записи» — только профили, Аккаунт: GET/DELETE /v1/account, role, isAdmin, Админка: /v1/admin/* (жалобы, баны, журнал), admin_audit_log — журнал админов, T100: бан в соцсети на 1–30 дней — нельзя публиковать, комментировать, лайкать, T101: жалоба хранит автора записи — можно банить после удаления записи, T102: бан в соцсети закрывает и комнаты; обратное неверно, T103: забаненный может менять профиль; жалобы на профиль — вопрос G10 (+17 more)

### Community 18 - "Приложение: настройки Expo"
Cohesion: 0.08
Nodes (24): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, typedRoutes, expo (+16 more)

### Community 19 - "StoryOverlayView.tsx"
Cohesion: 0.08
Nodes (37): CHROME_DIM, CHROME_ICON, chromeText, styles, clamp01(), ColorRow(), HueSlider(), set() (+29 more)

### Community 20 - "roles.ts"
Cohesion: 0.18
Nodes (11): CAPABILITIES, ROLE_LABEL, roleSchema, normalizeSearch(), parsePeopleQuery(), PEOPLE_SEARCH_MAX, PEOPLE_SEARCH_MIN, PEOPLE_SEARCH_PAGE_SIZE (+3 more)

### Community 21 - "forum/service.ts"
Cohesion: 0.03
Nodes (146): hasBlocked(), isBlockedEitherWay(), notBlockedBy(), unlessBlocked(), userNotFound(), canSeeContent(), privateAccount(), visibleAuthor() (+138 more)

### Community 22 - "AccountPages.tsx"
Cohesion: 0.09
Nodes (40): voteBusyHint(), Mode, ParticipantActions(), styles, Props, SpeakingRing(), styles, Tile() (+32 more)

### Community 23 - "lib/api.test.ts"
Cohesion: 0.19
Nodes (16): fetchHealth(), getProfile(), getPushConfig(), subscribePush(), privacy, profile, unsubscribePush(), base64UrlToBytes() (+8 more)

### Community 24 - "MessageBubble.tsx"
Cohesion: 0.08
Nodes (34): MediaRoute(), getMedia(), AttachmentsBlock(), GifBlock(), photoUri(), ShareBlock(), styles, toAttachments() (+26 more)

### Community 25 - "core/routes.ts"
Cohesion: 0.04
Nodes (125): Config, deleteAccount(), changePassword(), checkCurrentPassword(), codeAlreadySent(), confirmAccountDeletion(), countAttempt(), finishPasswordSetup() (+117 more)

### Community 26 - "Документы: три личности и качество"
Cohesion: 0.10
Nodes (22): Три личности: аккаунт, профиль соцсети, персона комнат, persona_links — единственная связь аккаунта с персоной (core/identity), Качество: автотесты, anonymity.test.ts, обход t.routes по ролям, boot.test.ts, Роли: студент, преподаватель, гость, Ник комнат нельзя связать с аккаунтом и профилем ни в одном ответе, Запреты проверяет сервер, а не экран, Коды ошибок API, Общие правила API: JSON, Bearer, нет accountId и почты, ошибки (+14 more)

### Community 27 - "admin/service.ts"
Cohesion: 0.06
Nodes (55): AdminRouteDeps, idParam, PersonaParams, ProfileParams, registerAdminRoutes(), whoIs(), ReportParams, statusQuery (+47 more)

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
Cohesion: 0.08
Nodes (32): SettingsScreen(), styles, ThemeBody(), styles, apply(), connectLanguageStorage(), listeners, setLanguage() (+24 more)

### Community 32 - "Группа 32"
Cohesion: 0.12
Nodes (18): Экраны вне вкладок: login, verify, profile/setup, posts, rooms, stories, Expo Router: маршруты в src/app, Нижнее меню (tabs): Лента, Войс, Создать, Профиль; Tabs.Protected, Команды: pnpm check, dev:server, dev:web, livekit, drizzle-kit, тестовые коды, Типовые конфликты: graphify-out, drizzle, DECISIONS (T-номера), ROADMAP, Документация — источник правды, Работа с помощниками: рутина на Sonnet, безопасность не отдавать, Главный экран: истории, строка войса, лента, нижнее меню (+10 more)

### Community 33 - "mobile/package.json"
Cohesion: 0.04
Nodes (63): dependencies, @app/shared@workspace:*, expo@~58.0.26, expo-blur@~58.0.6, expo-camera@~58.0.14, expo-clipboard@~58.0.4, expo-constants@~58.0.16, expo-device@~58.0.5 (+55 more)

### Community 34 - "stories/service.ts"
Cohesion: 0.07
Nodes (47): purgeExpiredMailChanges(), findAbandonedGuestIds(), blockedIdsOf(), friendIdsOf(), deleteMedia(), MediaDeps, purgeOldNotifications(), dmAttachments (+39 more)

### Community 35 - "Группа 35"
Cohesion: 0.13
Nodes (17): dependencies, zod@^4.0.0, devDependencies, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, zod (+9 more)

### Community 36 - "profile/service.ts"
Cohesion: 0.08
Nodes (47): forbidden(), getAccountStanding(), requireCapability(), requireNotBanned(), unauthorized(), friendCountOf(), cleanFileName(), matchesType() (+39 more)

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
Cohesion: 0.13
Nodes (12): livekit-client@^2.25.0, call, voiceSupported, listParticipants(), ROOM_EVENTS, toParticipant(), useCall(), voiceSupported (+4 more)

### Community 47 - "FilterSheet.tsx"
Cohesion: 0.07
Nodes (55): AdFilters, asksAudienceIn(), countActive(), emptyFilters(), FILTER_CATEGORIES, FilterCategory, filterCategoryOf(), FilterGroup (+47 more)

### Community 48 - "Группа 48"
Cohesion: 0.17
Nodes (12): Остановка: закончился лимит около 06:35, Итог ночи: 303 автотеста, денег не потрачено, Часть 3: лента, нижнее меню, строка войса — готово, Найдено: кнопка-шар была вложена в кнопку-строку, Часть 3 проверена в браузере тремя ролями, Часть 4: истории — готово, Часть 4: проверено автотестами и в браузере, Не проверено: выбор фото и жесты на телефоне (+4 more)

### Community 49 - "notifications/service.ts"
Cohesion: 0.06
Nodes (70): notBlockedWith(), onBlock(), idParam, registerFriendsRoutes(), accountOf(), me(), allows(), areFriends() (+62 more)

### Community 50 - "persona/service.ts"
Cohesion: 0.15
Nodes (15): changeAvailableAt(), getPersona(), loadPersona(), nicknameTaken(), setNickname(), toResponse(), checkNickname(), NICKNAME_CHANGE_INTERVAL_DAYS (+7 more)

### Community 51 - "request"
Cohesion: 0.07
Nodes (40): toggleHand(), banAccount(), banFromRooms(), closeRoomReport(), dismissPostReport(), liftRoomsBan(), listAdminLog(), listPostReports() (+32 more)

### Community 52 - "Группа 52"
Cohesion: 0.24
Nodes (10): Совместная работа: два человека, общая память — только GitHub, Правила graphify: query перед grep, update после изменений, Чужое не трогать: не менять чужие задачи, без force-push, без секретов, Конец задачи: pnpm check, merge main, статус «на проверке», /graphify, PR, Начало задачи: pull main, ветка автор/задача, черновик PR, строка в ROADMAP, Отметка .claude/night-heartbeat — одна сессия за раз, Ночной план 22.11.2026 — выполнен, правила отменены, Правила ночи: без остановок, без трат, не ломать сделанное (+2 more)

### Community 53 - "mocks/voice.ts"
Cohesion: 0.11
Nodes (25): VoiceScreen(), buzz(), VoiceHome(), join(), onMic(), ADJECTIVES, ANCHOR, ANIMALS (+17 more)

### Community 54 - "ChatComposer.tsx"
Cohesion: 0.07
Nodes (50): publish(), photoIdsFor(), uploadForumFile(), BubbleAttachments(), DraftStrip(), FileBadge(), FileCard(), RemoveButton() (+42 more)

### Community 55 - "profile.ts"
Cohesion: 0.10
Nodes (18): dateOnlySchema, DEFAULT_PROFILE_PRIVACY, myProfileResponseSchema, PrivacyResponse, PROFILE_COURSE_MAX, PROFILE_DEPARTMENT_MAX, PROFILE_FACULTY_MAX, PROFILE_LINK_MAX (+10 more)

### Community 56 - "admin.ts"
Cohesion: 0.10
Nodes (19): ADMIN_ACCOUNT_BAN_MAX_DAYS, ADMIN_ACTION_LABEL, ADMIN_ACTIONS, ADMIN_PAGE_SIZE, ADMIN_ROOMS_BAN_MAX_DAYS, AdminAccountBanRequest, AdminAction, adminLogEntrySchema (+11 more)

### Community 57 - "Группа 57"
Cohesion: 0.29
Nodes (6): compilerOptions, noUncheckedIndexedAccess, strict, extends, include, expo/tsconfig.base

### Community 58 - "ads.ts"
Cohesion: 0.07
Nodes (45): ListSection(), SectionScreen(), styles, AdRowProps, styles, AD_CATEGORIES, AD_DESCRIPTION_MAX, AD_DISTRICT_MAX (+37 more)

### Community 59 - "profileCache.ts"
Cohesion: 0.17
Nodes (14): DateParts, fromIsoDate(), toIsoDate(), DEFAULT_EXTRAS, parseBirth(), parseExtras(), ProfileExtras, current (+6 more)

### Community 60 - "server/package.json"
Cohesion: 0.18
Nodes (10): @app/shared@workspace:*, @fastify/websocket@^11.3.8, pg@^8.23.1, @app/shared, name, private, type, version (+2 more)

### Community 61 - "Группа 61"
Cohesion: 0.40
Nodes (4): allowBuilds, esbuild, nodeLinker, packages

### Community 62 - "demoComments.ts"
Cohesion: 0.13
Nodes (16): commentGifOf(), GIF_PLACEHOLDER, gifs, listeners, rememberCommentGif(), subscribe(), gif, useCommentGif() (+8 more)

### Community 65 - "lib/push.ts"
Cohesion: 0.23
Nodes (17): registerPushDevice(), removePushDevice(), key(), readDevice(), sessionMark(), writeDevice(), PushSetup(), enable() (+9 more)

### Community 66 - "math"
Cohesion: 0.07
Nodes (28): area2(), road_length(), center_block(), P(), Q(), cut_facade(), back(), east_frame() (+20 more)

### Community 67 - "build"
Cohesion: 0.06
Nodes (22): bench(), bench_plain(), build(), clear_of_extras(), free(), on_drive(), paved(), wall_gap() (+14 more)

### Community 68 - "posts/api.test.ts"
Cohesion: 0.11
Nodes (16): deleteComment(), deletePost(), getPost(), likePost(), reportComment(), author, comment, post (+8 more)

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
Cohesion: 0.08
Nodes (48): obstacleOf(), boxOf(), pointsOf(), bounds, square, indoor, pitches, ModelPlace (+40 more)

### Community 85 - "AvatarCropper.tsx"
Cohesion: 0.11
Nodes (35): AvatarCropper(), animate(), done(), flip(), reset(), settle(), show(), startHold() (+27 more)

### Community 86 - "messages/service.ts"
Cohesion: 0.03
Nodes (127): nameForType(), TYPE_EXTENSIONS, readMedia(), findProfileId(), BusHandler, PRESENCE_REFRESH_MS, PRESENCE_TTL_MS, RealtimeBus (+119 more)

### Community 88 - "draco_decoder.js"
Cohesion: 0.08
Nodes (24): AttributeOctahedronTransform(), AttributeQuantizationTransform(), AttributeTransformData(), castObject(), Decoder(), DecoderBuffer(), destroy(), DracoFloat32Array() (+16 more)

### Community 89 - "app/friends.tsx"
Cohesion: 0.08
Nodes (25): FriendsScreen(), accept(), confirmRemove(), decline(), goTo(), tabLabel(), add(), setFriendship() (+17 more)

### Community 90 - "likes.ts"
Cohesion: 0.18
Nodes (12): getMyLike(), authorSchema, LIKE_TARGETS, LIKE_TEXT_MAX, LikedItemResponse, likedItemResponseSchema, likedItemSchema, LIKES_FILTERS (+4 more)

### Community 91 - "Map3DScreen.tsx"
Cohesion: 0.12
Nodes (21): BODY_RADIUS, Controls, EYE_HEIGHT, FOV, MapMode, WALK_SPEED, Box, clamp() (+13 more)

### Community 92 - "JobForm.tsx"
Cohesion: 0.06
Nodes (68): NewAd_job(), NewAd_rent(), NewAd_service(), NewTopicScreen(), AddressField(), styles, getAddressIndex(), CategorySheet() (+60 more)

### Community 93 - "commentThreads.ts"
Cohesion: 0.16
Nodes (13): ancestorsOf(), buildTree(), own(), parentNode(), setDepth(), setMissing(), trueDepth(), MAX_DEPTH (+5 more)

### Community 94 - "c"
Cohesion: 0.11
Nodes (47): c(), Ba(), Ca(), Cg(), Db(), Df(), Dg(), Eb() (+39 more)

### Community 95 - "notifications.ts"
Cohesion: 0.10
Nodes (23): expoTokenSchema, MarkNotificationsReadRequest, markNotificationsReadRequestSchema, NOT_CONNECTED_NOTIFICATION_TYPES, NOTIFICATION_GROUPS, NOTIFICATION_TYPES, notificationItemSchema, NOTIFICATIONS_PAGE_SIZE (+15 more)

### Community 96 - "build_campus.py"
Cohesion: 0.13
Nodes (18): car(), make_materials(), material(), minimap(), minimaps(), noise(), parking(), save_image() (+10 more)

### Community 97 - "W"
Cohesion: 0.09
Nodes (22): church(), block(), G(), GK(), quad(), rect(), vec(), dome() (+14 more)

### Community 98 - "Scene.tsx"
Cohesion: 0.08
Nodes (26): clampOrbit(), orbitEye(), alive(), CLEAR_GLASS, clouds(), cubeMaterial, cubeTilt, cubeUniforms (+18 more)

### Community 100 - "useComments"
Cohesion: 0.23
Nodes (14): getComments(), flatten(), merge(), remember(), rootOf(), useComments(), drop(), hasMoreReplies() (+6 more)

### Community 101 - "src/forum/forum.ts"
Cohesion: 0.05
Nodes (46): addForumMessage(), createForumTopic(), deleteForumMessage(), deleteForumTopic(), extendForumTopic(), forumLiveUrl(), getForumThread(), getForumTopics() (+38 more)

### Community 102 - "filters.test.ts"
Cohesion: 0.14
Nodes (16): AdFiltersData, adFiltersSchema, countActiveFilters(), emptyAdFilters(), fold(), matchesAdQuery(), selectFilterCategory(), ad() (+8 more)

### Community 103 - "JobForm.tsx"
Cohesion: 0.09
Nodes (28): cardPrice(), Employment, EMPLOYMENTS, emptyJobDraft(), formatSalary(), hasSalary(), isJobTouched(), JOB_ADDRESS_MAX (+20 more)

### Community 104 - "cone"
Cohesion: 0.12
Nodes (21): bush(), cone(), gazebo(), hall(), block(), box(), diploma(), flat() (+13 more)

### Community 105 - "map3d-osm.mjs"
Cohesion: 0.08
Nodes (24): bounds, BOX, buildings, centerInside(), clipLine(), context, fence, FENCE_WAYS (+16 more)

### Community 106 - "profile.ts"
Cohesion: 0.07
Nodes (28): endOtherSessions(), getLoginHistory(), Audience, AUDIENCES, audienceSchema, EndSessionsResponse, endSessionsResponseSchema, friendItemSchema (+20 more)

### Community 107 - "showToast"
Cohesion: 0.03
Nodes (100): run(), ChatRoute(), MessagesScreen(), adTypeOf(), openSeller(), clearHistory(), deleteMessage(), downloadFile() (+92 more)

### Community 108 - "build-addresses.py"
Cohesion: 0.11
Nodes (14): decode(), is_street(), main(), natural_key(), read_csv(), split_street(), audit(), road_gap() (+6 more)

### Community 109 - "VoiceMenu.tsx"
Cohesion: 0.07
Nodes (38): createStyles(), Orb(), OrbProps, useLoop(), RoomEntry(), handlePress(), styles, describeRooms() (+30 more)

### Community 110 - "BlockedBody.tsx"
Cohesion: 0.20
Nodes (14): run(), blockUser(), getBlocked(), unblockUser(), emit(), markBlocked(), markUnblocked(), confirm() (+6 more)

### Community 111 - "corridors"
Cohesion: 0.17
Nodes (24): corridors(), arrow(), bench(), block(), board(), box(), cooler(), door_ts() (+16 more)

### Community 112 - "AddressField.tsx"
Cohesion: 0.15
Nodes (21): AddressData, AddressIndex, buildIndex(), districtOf(), highlight(), IndexedStreet, KnownDistrict, matchesAll() (+13 more)

### Community 113 - "StoryCanvas.tsx"
Cohesion: 0.06
Nodes (32): react-native-gesture-handler@~3.3.0, Animed(), CanvasPhoto, CanvasTrash, Layered(), light(), medium(), ObjectProps (+24 more)

### Community 114 - "features/forum/forum.ts"
Cohesion: 0.05
Nodes (72): ForumTopicScreen(), back(), openFile(), remove(), Scroller, styles, attachmentsPreview(), blockedMessage() (+64 more)

### Community 115 - "gif/gifs.ts"
Cohesion: 0.18
Nodes (11): fetchGifs(), loadMore(), onScroll(), appendGifs(), fromServerGif(), searchTestGifs(), ShownGif, splitColumns() (+3 more)

### Community 116 - "createRedisBus"
Cohesion: 0.22
Nodes (3): ioredis@^6.1.1, createRedisBus(), ioredis

### Community 117 - "signupForm.ts"
Cohesion: 0.11
Nodes (22): SIGNUP_STEPS, SignupRole, toSignup(), displayNameOf(), emptySignupValues, Gender, nameError(), SignupErrors (+14 more)

### Community 118 - "gifsru.ts"
Cohesion: 0.09
Nodes (19): GifCache, MemoryGifCache, PerAccountLimiter, createGifsRuProvider(), call(), load(), login(), tokenOf() (+11 more)

### Community 119 - "AdDetailScreen.tsx"
Cohesion: 0.12
Nodes (28): adsCountText(), sinceText(), ActionButton(), AmenityGrid(), Badges(), BottomBar(), ExpandableText(), HomeStats() (+20 more)

### Community 120 - "MapChrome.tsx"
Cohesion: 0.10
Nodes (24): CHIP_SLOP, EdgeFade(), Glass(), MapChrome(), Props, styles, TopGlyph(), WalkGlyph() (+16 more)

### Community 121 - "Emblem.tsx"
Cohesion: 0.12
Nodes (19): expo-sensors@~58.0.5, line(), OrbitIcon(), OrbitIconName, Dot, DOTS, Emblem(), Frame (+11 more)

### Community 122 - "geo.ts"
Cohesion: 0.33
Nodes (11): isBlocked(), near(), Obstacle, walk(), closestOnSegment(), inPolygon(), groundHeight(), inZone() (+3 more)

### Community 123 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, db:seed, db:studio, dev, start, test, typecheck

### Community 124 - "ads/api.ts"
Cohesion: 0.05
Nodes (50): FavoritesRoute(), AdsQuery, countAds(), createAd(), deleteAd(), getAd(), getAds(), getAdStats() (+42 more)

### Community 125 - "filters.ts"
Cohesion: 0.14
Nodes (13): ItemDetailsData, JobDetailsData, RentDetailsData, serviceAsksAudience(), ServiceDetailsData, asksAudienceIn(), FILTER_CATEGORY_IDS, FilterCategoryId (+5 more)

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
Cohesion: 0.09
Nodes (29): nextStoryBg(), STORY_BG_COLORS, STORY_BG_ORDER, storyTextColor(), AnimatedCircle, FLASHES, Mode, MODE_LABEL (+21 more)

### Community 135 - "StoryEditor"
Cohesion: 0.23
Nodes (11): StoryEditor(), add(), addGif(), addPhotos(), beginStroke(), eraseAt(), moveStroke(), penWidth() (+3 more)

### Community 136 - "notifications/format.test.ts"
Cohesion: 0.20
Nodes (10): expo-notifications@~58.1.11, ACTIONS, notificationParts(), notificationText(), anna, safePushPath(), usePushTaps(), NotificationItem (+2 more)

### Community 137 - "adDetail.ts"
Cohesion: 0.09
Nodes (29): AdType, AdView, buildAdView(), filled(), label(), labels(), money(), Spec (+21 more)

### Community 138 - "matchesAdFilters"
Cohesion: 0.38
Nodes (10): adDistrict(), groupKey(), has(), matchesAdFilters(), matchesCommon(), matchesHousing(), matchesItems(), matchesJobs() (+2 more)

### Community 139 - "friends/testData.ts"
Cohesion: 0.14
Nodes (19): getMentionable(), FACULTIES, FIRST, LAST, LETTERS, make(), nicknameFor(), NOW (+11 more)

### Community 140 - "StoryFlow"
Cohesion: 0.36
Nodes (7): createStory(), StoryFlow(), done(), publishPhoto(), publishText(), VideoNotice(), useStoryVisibility()

### Community 141 - "PrivacyBody.tsx"
Cohesion: 0.04
Nodes (96): GUEST_ITEMS, ItemBody(), styles, TITLES, SettingsPageScreen(), getNotificationSettings(), saveNotificationSettings(), AboutBody() (+88 more)

### Community 142 - "types.ts"
Cohesion: 0.15
Nodes (12): campus, centroid(), signedArea(), Building, BuildingKind, CampusData, Flat, Green (+4 more)

### Community 143 - "3D-карта: какие фото нужны"
Cohesion: 0.18
Nodes (10): 1. Главный вход и центральный блок (самое важное), 2. Крылья главного корпуса, 3. Внутренние дворы, 3D-карта: какие фото нужны, 4. Площадь и территория, 5. Футбольное поле (для следующего блока), 6. Остальные здания на территории, 7. Внутри корпуса (понадобится позже) (+2 more)

### Community 144 - "stairs"
Cohesion: 0.38
Nodes (10): stairs(), block(), box(), flat(), I(), O(), rail(), wall_d() (+2 more)

### Community 145 - "MediaScreen.tsx"
Cohesion: 0.07
Nodes (38): AdStatsRoute(), AdStatsData, AdStatsDay, AdStatsScreen(), AdStatsTotals, PERIODS, StatsPeriod, styles (+30 more)

### Community 146 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/react@~19.3.0, @types/three@^0.187.0, typescript@~6.0.3, vitest@^4.0.0, typescript, vitest, @types/react (+1 more)

### Community 147 - "korp_l"
Cohesion: 0.31
Nodes (4): korp_l(), korp_l_building(), korp_l_door(), korp_l_frame()

### Community 149 - "persona.ts"
Cohesion: 0.50
Nodes (3): roomPersonaResponseSchema, SetNicknameRequest, setNicknameRequestSchema

### Community 151 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, start, test, typecheck, web

### Community 152 - "callRuntimeCallbacks"
Cohesion: 0.32
Nodes (8): addOnPostRun(), addOnPreRun(), callRuntimeCallbacks(), initRuntime(), postRun(), preRun(), run(), doRun()

### Community 154 - "icons.tsx"
Cohesion: 0.06
Nodes (42): AdPhoto(), SectionIcon(), styles, toggleChoice(), AdGallery(), dist(), PhotoViewer(), Pt (+34 more)

### Community 155 - "ProfileForm.tsx"
Cohesion: 0.05
Nodes (42): FriendsOfScreen(), action(), State, styles, ProfileSetupScreen(), MyProfileScreen(), styles, RoleIcon() (+34 more)

### Community 156 - "eventsView.ts"
Cohesion: 0.05
Nodes (50): attendEvent(), getEvents(), unattendEvent(), cache, chunk(), crc32(), crcTable, testPhoto() (+42 more)

### Community 159 - "client.ts"
Cohesion: 0.03
Nodes (95): AppDeps, buildApp(), errorBody(), authenticate(), cursorQuery, idParam, registerBlocksRoutes(), accountOf() (+87 more)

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

### Community 169 - "useColors"
Cohesion: 0.03
Nodes (134): GROUPS, ScheduleScreen(), styles, CommentsDemoScreen(), styles, LoginScreen(), submit(), styles (+126 more)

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
Cohesion: 0.07
Nodes (33): SectionRow(), styles, TypingDots(), TAB_BAR, CatalogIcon(), FeedIcon(), MapIcon(), VoiceIcon() (+25 more)

### Community 174 - "design-fixer-small.md"
Cohesion: 0.50
Nodes (3): Границы, Общие правила (обязательны), Что ты делаешь

### Community 176 - "StoryViewer"
Cohesion: 0.08
Nodes (27): GifSheet(), Gif, deleteStory(), getStoryViewers(), markStoryViewed(), replyToStory(), author, story (+19 more)

### Community 178 - "setup"
Cohesion: 0.40
Nodes (5): photo(), setup(), call(), publish(), upload()

### Community 179 - "sortAdsData"
Cohesion: 0.60
Nodes (5): adComparablePrice(), sortAdsData(), byDate(), byPrice(), byTitle()

### Community 181 - "scheduleExample.ts"
Cohesion: 0.29
Nodes (6): EXAMPLE_GROUPS, ExampleGroup, Lesson, ScheduleDay, WEEK_A, WEEK_B

### Community 191 - "devSessions.ts"
Cohesion: 0.12
Nodes (25): expo-secure-store@~58.0.3, devLoginToken(), ensureTestSession(), isTestEmail(), profileFor(), read(), Record, seedTestContent() (+17 more)

### Community 192 - "BirthPicker.tsx"
Cohesion: 0.12
Nodes (17): change(), fix(), dateOf(), ageOn(), daysInMonth(), MIN_AGE, MONTHS, ageLabel() (+9 more)

### Community 195 - "toastStore.ts"
Cohesion: 0.06
Nodes (44): NotificationsRoute(), getMyLikes(), FILTERS, keyOf(), open(), Row(), State, styles (+36 more)

### Community 203 - "src/index.ts"
Cohesion: 0.04
Nodes (80): MyAdsRoute(), CHOICES, NewAdChooser(), styles, EventsScreen(), styles, ForumScreen(), openSection() (+72 more)

### Community 209 - "Перед запуском"
Cohesion: 0.33
Nodes (5): Лимиты запросов — перенести в Redis, Настроить `trustProxy` за прокси (nginx), Номер миграции объявлений, Перед запуском, Фильтры объявлений — перенести в запрос к базе

## Ambiguous Edges - Review These
- `P17–P19: проект — соцсеть, комнаты — модуль; три личности` → `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`  [AMBIGUOUS]
  docs/DECISIONS.md · relation: conceptually_related_to

## Knowledge Gaps
- **86 isolated node(s):** `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи`, `T103: забаненный может менять профиль; жалобы на профиль — вопрос G10`, `Б7. Связь с админами: «Сообщить админам», почта` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1869 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `t()` connect `t` to `moderation/service.ts`, `FullCatalogHome.tsx`, `ChatListScreen.tsx`, `SellForm.tsx`, `Comments.tsx`, `StoryCamera.tsx`, `notifications/format.test.ts`, `adDetail.ts`, `Button`, `StoryEditor`, `StoryFlow`, `PrivacyBody.tsx`, `t`, `StoryOverlayView.tsx`, `friends/testData.ts`, `MediaScreen.tsx`, `StoryOverlayView.tsx`, `AccountPages.tsx`, `lib/api.test.ts`, `MessageBubble.tsx`, `icons.tsx`, `ProfileForm.tsx`, `eventsView.ts`, `i18n/index.ts`, `useColors`, `Перевод интерфейса`, `TabBar.tsx`, `voice.web.ts`, `FilterSheet.tsx`, `StoryViewer`, `request`, `mocks/voice.ts`, `ChatComposer.tsx`, `ads.ts`, `BirthPicker.tsx`, `lib/push.ts`, `toastStore.ts`, `src/index.ts`, `JobForm.tsx`, `ma`, `AvatarCropper.tsx`, `app/friends.tsx`, `JobForm.tsx`, `c`, `src/forum/forum.ts`, `JobForm.tsx`, `showToast`, `VoiceMenu.tsx`, `BlockedBody.tsx`, `StoryCanvas.tsx`, `features/forum/forum.ts`, `gif/gifs.ts`, `signupForm.ts`, `AdDetailScreen.tsx`, `Emblem.tsx`, `ads/api.ts`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `t()` (e.g. with `$h()` and `Kb()`) actually correct?**
  _`t()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `Аккаунт: GET/DELETE /v1/account, role, isAdmin`, `T101: жалоба хранит автора записи — можно банить после удаления записи` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `posts/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.048087431693989074 - nodes in this community are weakly interconnected._
- **Why does `useColors()` connect `useColors` to `FullCatalogHome.tsx`, `Map3DScreen.tsx`, `ChatListScreen.tsx`, `SellForm.tsx`, `Comments.tsx`, `t`, `Button`, `PrivacyBody.tsx`, `t`, `MediaScreen.tsx`, `AccountPages.tsx`, `MessageBubble.tsx`, `icons.tsx`, `ProfileForm.tsx`, `i18n/index.ts`, `TabBar.tsx`, `FilterSheet.tsx`, `mocks/voice.ts`, `ChatComposer.tsx`, `ads.ts`, `BirthPicker.tsx`, `toastStore.ts`, `src/index.ts`, `app/friends.tsx`, `JobForm.tsx`, `showToast`, `VoiceMenu.tsx`, `BlockedBody.tsx`, `features/forum/forum.ts`, `AdDetailScreen.tsx`, `MapChrome.tsx`, `Emblem.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Are the 178 inferred relationships involving `ha()` (e.g. with `ac()` and `Ad()`) actually correct?**
  _`ha()` has 178 INFERRED edges - model-reasoned connections that need verification._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `P17–P19: проект — соцсеть, комнаты — модуль; три личности` and `Стек T1–T16: Expo, Fastify, pnpm, PostgreSQL+Drizzle, LiveKit, WebSocket, Docker Compose`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._