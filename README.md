# Brotherhood Web

[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Brotherhood Web is the web application for the Brotherhood platform, built with React, TypeScript and Vite. Its shared application shell provides system light/dark themes, responsive backgrounds and browser navigation. Typed HTTP transport and reusable form helpers support cookie-based authentication, session restoration, shared API execution, personal account settings, same-origin WebSocket notifications, administrative user management with linked accounts, protected log inspection, the CVZ-only town character catalog, character administration with shared gifts, WebP character images, daily town interactions and the CVZ-only squad cat catalog with skills and nested skins, plus shared CVZ events and date-aware town availability.

```mermaid
flowchart LR
    User[User] --> App[Brotherhood Web]
    App --> Portal[Home portal for guides and news/events]
    Portal --> Forum[FORUM-only categories and discussions]
    App --> Town[CVZ-only town character catalog]
    App --> Cats[CVZ-only squad cat catalog and skins]
    App --> NotFound[Not-found page]
    App --> Login[Sign in]
    App --> Account[Personal account settings]
    App --> Users[Administrative users]
    App --> Logs[Administrative logs]
    System[System color preference] --> Theme[ThemeProvider]
    Theme --> App
```

## Why this project?

The repository provides a common foundation for the Brotherhood web interface. Routed pages share navigation, theme colors, layout and a copyright footer linking to the author’s GitHub profile, while components, configuration, types and styles are organized by responsibility.

The current version establishes the themed shell, shared API/form infrastructure, authentication flow, personal account settings, shared WebSocket/list-refresh infrastructure, administrative user management with linked accounts, protected log inspection, the CVZ-only town character catalog, character administration with shared gifts, WebP character images, daily town interactions and the CVZ-only squad cat catalog with skills and nested skins, plus shared CVZ events and date-aware town availability. The root route opens the portal. Publications and discussions require FORUM. The town and squad catalogs require CVZ.

## Features

| Area                 | Capabilities                                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Theme                | Follow the system light/dark preference and react to preference changes while the page is open                                          |
| Appearance           | Separate light and dark WebP backgrounds, shared color variables and a Brotherhood favicon                                              |
| Navigation           | Sticky shared header, active town catalog link and browser history through React Router                                                 |
| Routing              | Home portal, forum, catalogs, login, account settings, administrative users, logs and not-found routes                                  |
| Layout               | Responsive spacing, system fonts and visible keyboard focus                                                                             |
| Tooling              | Strict TypeScript, ESLint, Prettier, Vite development server and production build                                                       |
| HTTP transport       | Injected fetch client, typed JSON/blob/empty responses, same-origin cookies, request timeout, ETag revalidation and normalized failures |
| Form feedback        | Shared submission state, field error rendering, text value extraction and form styles                                                   |
| Authentication       | Cookie-based login, session restoration, renewal and logout                                                                             |
| Access control       | Reusable role/scope guard and account-scoped administration mode                                                                        |
| Password fields      | Accessible show/hide control shared by credential inputs                                                                                |
| Account settings     | Independent profile forms and superadmin self-permissions with session renewal                                                          |
| Notifications        | Same-origin users channel for ADMIN, plus shared-gift notifications for ADMIN and CVZ                                                   |
| List infrastructure  | Immediate HTTP loading, optional socket signals, Data-Version checks and mutation-safe refresh                                          |
| User administration  | Scope-filtered cards, separate general/clan sections, role assignment and confirmed deletion                                            |
| Name search          | Reusable header search with case/accent-insensitive matching and a clear control                                                        |
| Linked accounts      | Select an existing main account by name and display main/secondary account names                                                        |
| Log inspection       | Full ADMIN access, UTC dates, severity filters, pagination, details and conditional refresh                                             |
| Town catalog         | CVZ-only character listing, gifts, friendship points, costs and shared name search                                                      |
| Town administration  | Create, edit and delete characters in administration mode with both ADMIN and CVZ roles                                                 |
| Shared events        | Select, create and edit shared events from either character or cat forms; event-aware names and town availability                       |
| Shared gifts         | Select existing gifts, create or edit shared definitions and assign character-specific points                                           |
| Character images     | WebP portraits, local fallback, raw JPEG/PNG/WebP uploads and retries after partial saves                                               |
| Daily interactions   | Record conversations and gifts separately, show their dates and reset completion at UTC midnight                                        |
| Squad and equipment  | Up to five members, shared stars/skins, roster portraits and percentage attack/cadence equipment bonuses for squad members              |
| Squad administration | Create/edit/delete cats and complete skills; independently create/edit/delete skins and upload JPEG, PNG or WebP images                 |
| Squad catalog        | CVZ-only squad cats, rarity filters, shared name search, WebP portraits, base statistics, skills and nested skins                       |
| Town filtering       | Combined name, daily interaction and available gift filters; gifts ordered by cost                                                      |
| CVZ clan             | Independent membership creation/updates, precise progression counters and per-member Markdown copy                                      |
| Home portal          | Guides and news/events sections with linked category headings and four compact thread previews per category                             |
| Forum                | FORUM-only groups, categories, threads and replies with title search and pagination                                                     |
| Moderation           | ADMIN + FORUM in administration mode can manage structure, restrict thread creation and close or reopen threads                         |
| Message editing      | Shared visual editor with inline formatting, link insertion, emojis, Markdown source mode and a sticky toolbar                          |
| Forum images         | JPEG, PNG and WebP uploads linked to posts, partial retries and inline image references                                                 |
| Dialogs              | Shared modal container for event editing and confirmed catalog/forum deletion                                                           |

The interface is in Spanish. The main page is the portal, with navigation to “Personajes del pueblo”, “Gatos” and “Foro”.

## Application flow

```mermaid
flowchart TD
    Start[Application starts] --> Restore[Restore session through auth refresh]
    Restore --> Session{Authenticated user?}
    Session -->|No| Guest[Portal sign-in message]
    Guest --> Login[Credential form]
    Login -->|Success| Home[Portal home route]
    Session -->|Yes| Home
    Home --> ForumRole{FORUM role?}
    ForumRole -->|Yes| PortalFeed[guides and news/events previews]
    PortalFeed --> Discussions[Forum threads]
    Home --> CVZ{CVZ role?}
    CVZ -->|Yes| Characters[Load characters and search names]
    CVZ -->|Yes| Cats[Read squad cats, skills and nested skins]
    Cats --> CatFilters[Combine name search and rarity filter]
    Characters -->|Outside administration mode| Interact[Record today conversation or gift]
    Characters -->|ADMIN and administration mode| Manage[Manage characters and shared gifts]
    CVZ -->|No| Denied[Show sign-in message without fetching characters]
    Session --> Role{ADMIN role?}
    Role -->|Yes| Socket[Start users notification channel]
    Logout --> Stop[Close current channel]
    Home --> Settings[Account menu]
    Settings --> Account[Personal account settings]
    Account --> Username[Update username and session metadata]
    Account --> Password[Change password and clear form on success]
    Settings -->|ADMIN role| Users[Manage users within API scope]
    Users --> Search[Search, create, edit or delete]
    Users --> Links[Link or unlink an existing main account]
    Settings -->|ADMIN role and scope| Logs[Inspect logs by UTC date and level]
    Logs --> Pages[Paginate and conditionally refresh]
    Settings --> Logout[Revoke session]
    Logout --> Guest
```

| Route                        | Screen                                                        |
| ---------------------------- | ------------------------------------------------------------- |
| `/`                          | Home portal with guides and news/events thread previews       |
| `/cat-vs-zombies`            | Town character catalog; data restricted to CVZ accounts       |
| `/cat-vs-zombies/squad-cats` | Squad cat catalog; data restricted to CVZ accounts            |
| `/login`                     | Credential form; authenticated users return to the portal     |
| `/settings`                  | Authenticated account settings                                |
| `/admin/users`               | User administration, restricted to the ADMIN role             |
| `/admin/logs`                | Log inspection, requiring both the ADMIN role and ADMIN scope |
| /foro                        | Forum groups and categories, requiring FORUM                  |
| /foro/categorias/:categoryId | Category threads with title search                            |
| /foro/hilos/:threadId        | Messages, replies, editing and attachments                    |
| Other paths                  | Page not found with a return link                             |

`OperationProvider` restores the cookie session at startup. The root renders the portal and waits for restoration before requesting publications for accounts with FORUM. The town route fetches its list only for accounts with CVZ. Guests and accounts without CVZ see “Debes iniciar sesión para ver el contenido.” without a character request. `ProtectedRoute` requires authentication for `/settings`, the ADMIN role for `/admin/users`, and both the ADMIN role and ADMIN scope for `/admin/logs`. Guests entering those protected routes go to `/login`; accounts missing the required role/scope return to the portal.

## Architecture

`src/main.tsx` mounts the application in React Strict Mode with `BrowserRouter`, `ThemeProvider`, `OperationProvider`, `AppContextProvider` and `App`. `src/App.tsx` defines the routes and shared layout, with page content rendered through an `Outlet`.

```mermaid
flowchart TD
    Main[main.tsx] --> Router[BrowserRouter]
    Router --> Theme[ThemeProvider]
    Theme --> Operations[OperationProvider]
    Operations --> Simulation[AppContextProvider]
    Simulation --> App[App routes]
    Operations --> Auth[AuthUtils]
    Operations --> API[ApiUtils HTTP and WebSocket]
    Lists[useApiList] --> Operations
    API --> Events[Same-origin users notifications]
    Auth --> API
    App --> Layout[NavigationLayout]
    Layout --> Navigation[NavigationMenu]
    Layout --> Pages[Page through Outlet]
    Theme --> Preference[matchMedia and useSyncExternalStore]
```

| Layer                      | Responsibility                                                                                             |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`             | Mount React, compose the router and providers, and load shell and form styles                              |
| `src/App.tsx`              | Define routes, apply the theme to the shell and compose the navigation layout                              |
| `src/components`           | Provide navigation, providers, guards, shared search, user/event editing, password inputs and API feedback |
| `src/config/navigation`    | Centralize route paths, labels and the router base path                                                    |
| `src/pages`                | Render town and squad catalogs, login, account settings, administrative users, logs and not-found screens  |
| `src/hooks`                | Manage shared form submission state and API list loading/refresh                                           |
| `src/utils`                | Implement HTTP/WebSocket transport, session management and form helpers                                    |
| `src/types/api`            | Define request, response and feedback contracts                                                            |
| `src/types/auth`           | Define session, dependency and route-guard contracts                                                       |
| `src/types/operation`      | Define shared authentication and API execution contracts                                                   |
| `src/types/users`          | Define account updates, linked user records and user editor contracts                                      |
| `src/types/search`         | Define generic search inputs and filtered-result callbacks                                                 |
| `src/types/cat-vs-zombies` | Define characters, shared gifts, relation inputs, editor props and nullable interaction metadata           |
| `src/types/events`         | Define shared event records, HTTP requests and editor contracts                                            |
| `src/types/squad-cats`     | Define cats, skills, nested skins, image requests and catalog presentation props                           |
| `src/types/logs`           | Define log records, pages, filters, cached requests and view state                                         |
| `src/types/socket`         | Define socket sessions, subscriptions, messages and lifecycle dependencies                                 |
| `src/types/theme`          | Define the theme mode and context contract                                                                 |
| `src/styles`               | Organize static styles by layout, component and page                                                       |

### System theme

`ThemeProvider` reads `matchMedia("(prefers-color-scheme: dark)")` and subscribes to its change events through `useSyncExternalStore`. `useTheme` exposes the current mode to the navigation layout, which sets `data-theme` on the application shell.

Shell CSS variables define the colors and select the corresponding WebP background. The provider follows the system setting without a manual theme selector or saved preference.

### Navigation and base path

`NavigationMenu` renders the shared header and receives its contents through `children`. `GameNavigation` shares portal, town and squad links and a role-gated forum link across the portal, catalogs and forum: tabs become a popover at 48rem or below, and the trigger becomes icon-only at 24rem or below. The active route stays highlighted; selecting a destination, Escape, an outside click or resizing closes the popover. Search, squad and account controls remain on one header row. Other pages retain their home navigation. A header element is passed through outlet context, including protected routes, so pages can place the shared search control beside the account menu.

`ROUTER_BASE_PATH` passes Vite's `BASE_URL` to `BrowserRouter`. The default configuration serves the application from `/`; the index route renders the portal.

### HTTP transport and errors

`ApiUtils` receives a `fetch` dependency through its constructor, defaulting to the browser implementation. Its typed request overloads support JSON results, binary Blob reads and explicitly empty successful responses.

```mermaid
flowchart LR
    Caller[Request caller] --> Client[ApiUtils request]
    Client --> Fetch[Injected fetch]
    Fetch --> Result{HTTP result}
    Result --> Success[Typed JSON, Blob or empty success]
    Result --> Failure[Normalized error with available status and details]
```

Requests use relative same-origin paths, `credentials: "same-origin"`, `cache: "no-store"` and a 10-second timeout for JSON requests. Image reads/uploads use a 60-second timeout. JSON bodies are serialized with the corresponding content type. Image uploads send the original file as the raw body with its MIME type; they do not use multipart data or JSON conversion. JSON successes retain optional `Data-Version` and `ETag` headers. A supplied cached success with an ETag adds `If-None-Match`. On HTTP 304, the transport reuses its cached data and keeps the previous version/ETag when the response omits those headers; new response metadata replaces them when present. A 304 without cached data follows the normal failure path.

Network failures become `NETWORK_ERROR`; unreadable HTTP error bodies use `HTTP_ERROR`; unreadable successful JSON or Blob responses become `RESPONSE_READ_ERROR`. API-provided error codes, messages and field details are preserved, with the HTTP status attached.

`ApiUtils` exposes typed domain methods through its private HTTP transport:

| Method   | Path                                | Purpose                                                                                 |
| -------- | ----------------------------------- | --------------------------------------------------------------------------------------- |
| `POST`   | `/auth`                             | Submit credentials and establish the cookie session                                     |
| `POST`   | `/auth/refresh`                     | Restore or renew the cookie session                                                     |
| `DELETE` | `/auth`                             | Revoke the session, expecting an empty successful response                              |
| `PATCH`  | `/users`                            | Update user fields, including a main-account ID, or the current username                |
| `GET`    | `/users`                            | List users visible within the API-authorized scope                                      |
| `POST`   | `/users`                            | Create a user with credentials, permitted access fields and an optional main-account ID |
| `DELETE` | `/users/:id`                        | Delete a user using the encoded identifier in the path, without a body                  |
| `PATCH`  | `/users/password`                   | Change the current password, expecting an empty successful response                     |
| `POST`   | `/town-characters`                  | Create a character with gift IDs and friendship points                                  |
| `PATCH`  | `/town-characters/:id`              | Update the name or replace the complete gift selection                                  |
| `DELETE` | `/town-characters/:id`              | Delete the character while retaining shared gift definitions                            |
| `GET`    | `/gifts`                            | Read the shared gift catalog, requiring ADMIN and CVZ                                   |
| `POST`   | `/gifts`                            | Create a shared gift name and optional costs                                            |
| `PATCH`  | `/gifts/:id`                        | Partially update a shared gift name/costs                                               |
| `GET`    | `/town-characters/:id/image`        | Read a public character image as a Blob                                                 |
| `PUT`    | `/town-characters/:id/image`        | Upload raw JPEG, PNG or WebP bytes with an empty 204 success response                   |
| `PATCH`  | `/town-characters/:id/interactions` | Record the signed-in CVZ account’s conversation and/or gift date                        |
| `GET`    | `/town-characters`                  | Read CVZ characters, gifts and nullable per-user interaction metadata                   |
| `GET`    | `/cvz-events`                       | List events with ADMIN and CVZ roles                                                    |
| `POST`   | `/cvz-events`                       | Create a shared event with inclusive DATE boundaries                                    |
| `PATCH`  | `/cvz-events/:id`                   | Update supplied event name or date fields                                               |
| `GET`    | `/squad-cats`                       | Read CVZ cats with base statistics, skills and nested skins                             |
| `GET`    | `/squad-cats/:id/image`             | Read the main cat WebP image as a Blob                                                  |
| `GET`    | `/squad-cat-skins/:id/image`        | Read a skin WebP image using its own ID                                                 |
| `POST`   | `/squad-cats`                       | Create a cat and its complete skills                                                    |
| `PATCH`  | `/squad-cats/:id`                   | Update cat fields and optionally replace all skills                                     |
| `DELETE` | `/squad-cats/:id`                   | Delete the cat, skills and skins                                                        |
| `PUT`    | `/squad-cats/:id/image`             | Upload raw JPEG, PNG or WebP bytes with an empty 204 response                           |
| `POST`   | `/squad-cat-skins`                  | Create an independent skin owned by an existing cat                                     |
| `PATCH`  | `/squad-cat-skins/:id`              | Update only the skin name or attack percentage                                          |
| `DELETE` | `/squad-cat-skins/:id`              | Delete one skin and its image                                                           |
| `PUT`    | `/squad-cat-skins/:id/image`        | Upload the skin image using the skin ID                                                 |
| `GET`    | `/logs`                             | List available log dates in UTC                                                         |
| `GET`    | `/logs?date=...&page=...&level=...` | Read a log page with optional page/level and conditional ETag caching                   |
| `POST`   | `/socket-sessions`                  | Allocate a notification session                                                         |
| `POST`   | `/socket-sessions/:id/refresh`      | Renew the subscribed socket session                                                     |
| `DELETE` | `/socket-sessions/:id`              | Release an unclaimed session                                                            |

### Shared form feedback

`useFormSubmission` clears the previous error, tracks submission state, retains normalized API failures and clears the busy state in a `finally` block. `ApiFeedback` renders field details or general errors with an alert role. Its field matching supports nested paths and an exact-match option, while general feedback can exclude fields already rendered beside an input.

`UiUtils.readFormValue` reads a form entry as text and returns an empty string when the field is absent. Shared CSS supplies form panels, fields, actions, notices and error styling. Request validation remains the API's responsibility.

### Portal and forum

The root route is the main page. The portal selects categories whose names contain “📚 Guías” or “📅 Noticias y eventos” without case sensitivity and shows up to four threads per category, ordered by thread creation date. Linked category headings appear above compact cards showing each initial post with its formatting and images. Cards link to the complete thread. The feed requests no forum data for guests or accounts without FORUM.

Forum pages use /foro, /foro/categorias/:categoryId and /foro/hilos/:threadId. Breadcrumbs identify the current location. Category rows display thread counts and the newest thread. Thread rows display reply counts and the author and date of the latest message. The header search submits a debounced title query to the API and resets pagination when it changes.

ADMIN and FORUM together grant moderation permissions. Administration mode exposes group/category creation and editing, confirmed cascading deletion, category restrictions and thread lock controls. Groups can include several category drafts in the same form. Partial saves retain pending categories without recreating successful records. Administrators can publish a closed thread, change its lock in the edit form or toggle the lock directly.

The shared message editor supports bold, italic, underline, strikethrough, code, links and emojis. Markdown mode disables visual formatting tools and preserves source text under the [markdown] prefix for rendering and later editing. Visual formatting uses [rich] with permitted inline tags. React renders the resulting text nodes and Markdown uses react-markdown with remark-gfm. The Markdown bundle loads when required.

The link button opens the shared dialog with a URL field and an optional caption, initially populated from selected text. In visual and Markdown modes, insertion replaces the selection or uses the saved caret position. The dialog keeps its insertion range separate from focus changes and does not submit the message form. Only HTTP and HTTPS destinations become clickable links. Visual drafts preserve links as `[link=ENCODED_URL]caption[/link]` inside the existing [rich] format; reopening and conversion to Markdown retain their destination and text.

The rounded message toolbar starts aligned to the left. When scrolling reaches its sticky position below navigation, it centers within the editor and gains an accent border and stronger shadow. It stays available while scrolling through that editor and returns to its normal alignment when scrolling back. The layout also supports narrow screens.

Forum attachments belong to posts. New thread uploads first resolve the initial post ID. Replies use the returned post ID. JPEG, PNG and WebP files are sent as raw binary with their MIME type through the authenticated same-origin client. The API validates the 5 MiB limit and converts images to WebP. The form retains saved messages, successful uploads and failed files so retries skip completed work.

Image positions use [image:USER_ID:IMAGE_ID] references. Adjacent images appear in rows of at most two and switch to one column when the message width would make them too small. Reads use both identifiers and the containing post ID. Blob URLs are released on unmount. Older unreferenced attachments appear in the gallery. Upload and deletion controls are available while editing. Deletion requires the uploader or a moderator in administration mode.

| Method         | Path                                                           | Purpose                                 |
| -------------- | -------------------------------------------------------------- | --------------------------------------- |
| GET / POST     | /forum-groups, /forum-categories, /forum-threads, /forum-posts | Forum records and paginated discussions |
| PATCH / DELETE | Forum resource paths with their record ID                      | Partial edits and deletion              |
| GET / POST     | /forum-posts/:id/images                                        | List or upload post attachments         |
| GET / DELETE   | /forum-posts/:id/images/:userId/:imageId                       | Read or delete an image                 |

### Shared dialogs

AppDialog receives a title, description and children, opens a modal dialog and returns focus to the trigger on close. It supports Escape cancellation and blocks dismissal during submission. Event editing and catalog/forum deletion reuse the container. Delete failures stay visible for retry.

### Session and request coordination

`OperationProvider` creates one `ApiUtils` and one `AuthUtils`, injects the API dependency into the session manager and exposes user/session state through `useOperationContext`. `AuthUtils` shares concurrent login, refresh and logout promises and tracks session generations and renewal revisions.

`executeApiRequest` captures the current session generation. It renews the session for HTTP 401 errors with the `AUTHENTICATION_REQUIRED` or `INVALID_TOKEN` code, then retries the original request once. Results from a previous session generation are replaced with a session-expired response. Refreshes can reuse a newer successful revision instead of starting another renewal.

Logout waits for an in-flight refresh and can renew an expired access cookie before retrying revocation. The browser manages the session cookies; the client does not store access or refresh tokens in JavaScript storage.

### Login, navigation and access control

The login form uses shared API field feedback, submission state and a password input with accessible show/hide actions. Guests see a sign-in link; authenticated users see their username, a red logout action and, for ADMIN accounts, an administration-mode toggle. Authenticated users can open “Mi cuenta” from that menu; ADMIN accounts also see “Administrar usuarios”; the “Logs” link additionally requires ADMIN in their scope.

Administration mode is keyed to the signed-in account. Enabling it preserves the current forum route. From other pages it opens the active squad catalog or the town catalog. Character-management controls additionally require the CVZ role. ADMIN without CVZ cannot list characters, load the shared gift catalog or manage those resources. Scopes do not substitute for either role. It does not grant API permissions. Access to user administration depends on the ADMIN role, independently of that toggle.

`ProtectedRoute` waits for session restoration, redirects guests to `/login` and redirects users lacking a required role or scope to the portal at /. The API remains responsible for authorization and request validation.

### Personal account settings

The protected `/settings` page contains independent username and password forms. Both use shared submission state and API feedback, and the password fields reuse the accessible visibility control. The forms are keyed by user ID so switching accounts resets their state.

The username form trims the submitted name and skips unchanged values. It sends `{ id, username }` to `PATCH /users`, then updates the active session username after success. `AuthUtils` also preserves a username edit made while a session refresh is in flight, preventing that refresh response from replacing the local update for the same account.

The password form sends `{ currentPassword, newPassword }` to `PATCH /users/password`. A successful empty response clears the password fields and shows a confirmation. Failed submissions retain the fields and display the API's error details.

Superadministrators with both the ADMIN role and ADMIN in scope also have a permissions form in personal settings. It submits only their own roles and scope, preserves the protected ADMIN selections and renews the session after a successful update. Account update permissions remain enforced by the API.

### WebSocket session lifecycle

`ApiUtils` owns the notification channel alongside the HTTP client. It allocates a session through `/socket-sessions`, opens `/events/:id` on the application origin and selects ws or wss from the page protocol. The client sends its requested entities after opening and waits for the server's subscription acknowledgement before treating notifications as subscribed.

ADMIN accounts subscribe to `users`; accounts with both ADMIN and CVZ subscribe to `users` and `gifts` in the same initial message. Gift notices carry `{ entity: "gifts", version }`. `GET /gifts` returns `{ version, data }` from one snapshot; the HTTP client maps that body version into the shared success metadata. Versions remain strings and are compared for equality without numeric conversion. Matching notices retain the cache; different versions trigger HTTP refresh. Reconnection acknowledgements resynchronize the mounted lists. No second subscription message or separate socket is used. Acknowledgements emit synchronization signals to subscribers; both users and gifts messages carry an entity and a string version. Subscribing to an already acknowledged channel immediately emits a synchronization signal. Consumers receive an unsubscribe function.

Failed allocations/connections retry with delays starting at 1 second, doubling up to 15 seconds. The handshake timeout is bounded by 30 seconds and the allocated session expiry. Unclaimed sessions are released when the connection is abandoned or construction fails; acknowledged connections close through the WebSocket lifecycle.

After acknowledgement, the client extends the socket session and schedules renewal ahead of expiry. It coordinates against authentication revisions, reuses a newer HTTP renewal where possible and extends again if a revision changes during extension. The provider synchronizes the channel when HTTP authentication renews.

`OperationProvider` starts the channel only after session restoration for accounts with the ADMIN role, regardless of administration-mode selection. Guests and CVZ-only accounts do not allocate a channel. Cleanup follows account/role changes, logout and provider unmount; changes to CVZ eligibility recreate the initial subscription with the authorized entities. The administrative users screen consumes this channel to refresh its list.

### Immediate list loading and refresh

`useApiList` starts its first HTTP request independently of WebSocket readiness. An optional entity enables notification-driven refresh; a null entity keeps HTTP loading without subscribing, and a null request suppresses both fetching and subscription.

The hook skips notifications whose version matches the last applied successful response, whether that version came from `Data-Version` or a versioned JSON body. It serializes requests, queues a refresh when another request is in flight and ignores responses after cleanup. `updateItems` applies a local list transformation, clears its snapshot version and requests revalidation; its mutation revision prevents an older in-flight response from replacing that local update.

The administrative users screen uses this hook with the `users` entity. The town catalog passes a null entity, so its initial HTTP read does not subscribe to character notifications or wait for the socket. For ADMIN+CVZ accounts, shared-gift notifications trigger HTTP refreshes of its nested gift data. The town page owns one shared gift list with the gifts entity and passes its result to the editor. Applied gift-version changes invalidate the nested character data. Personal account settings do not render an API-backed list.

### Administrative user management

/admin/users loads users immediately and displays up to three columns on wide screens. Empty grid columns retain their space when only one account is listed. The API determines which accounts are visible within the administrator's scope. Each card separates general account information from Clan Cat vs Zombies. A plus button opens creation and existing accounts can be edited or deleted. The signed-in account links to personal settings for its general account changes.

UserEditor reuses password visibility and shared field/general API feedback. Creation includes a password and editing omits an empty password. Superadministrators can assign all available roles and edit scope for ADMIN accounts. Limited administrators choose roles from their own scope, with the user's returned roles preselected. Role changes submit the complete selection in roles. Limited administrators omit scope from their requests. Protected ADMIN selections remain disabled. The API applies authorization and validation.

Successful saves immediately replace/add the returned record and sort by username; deletion removes the returned ID. Both revalidate through the shared list hook. Deletion requires confirmation, with a separate warning for deleting the current account. After a successful self-deletion, `AuthUtils.closeDeletedAccount` attempts logout and clears the same session if revocation fails; it preserves a newer session generation.

### CVZ clan membership and progression

User reads can include cvz_clan_data. Its absence means the account has no membership, while an object containing zero counters represents an existing member. ApiUtils maps the versioned users response into the shared list result and retains support for older direct arrays.

The clan section displays the last update, contributed experience, officer status, last officer departure date, maximum wave and maximum power. Experience, wave and power use dots as thousands separators in the listing and the copied Markdown. BIGINT counters remain decimal strings in forms and requests, preserving values beyond JavaScript's safe integer range.

Only accounts with both ADMIN and CVZ can create or update clan membership. The account editor and clan editor have separate forms, endpoints, submission feedback and save buttons. Existing users can receive membership through POST /cvz-clan-members. Existing members are updated through PATCH /cvz-clan-members/:id, where the path ID is the owning user ID. Editing sends changed fields only, including zero and false. An unchanged clan form skips the mutation.

The API controls last_updated and last_officer_date. The web uses the returned dates and never sends them as editable fields. Saved progression updates the matching user's cvz_clan_data and revalidates the list. Membership conflicts refresh users and switch between creation and editing according to the refreshed membership. Field validation failures retain the input and display the API's messages.

The clan heading includes a copy button that writes a Markdown heading for the member followed by a list of progression fields. The copied text uses the same formatted numbers as the card and has no generic table headers. Clipboard failures show feedback beside the section.

Clan mutations and user reads include cookies through credentials set to include. Clan routes share the development and preview proxy target. The existing users WebSocket entity refreshes membership changes using string versions and the same list subscription.

| Method | Path                  | Purpose                                  |
| ------ | --------------------- | ---------------------------------------- |
| GET    | /users                | Versioned users with optional clan data  |
| POST   | /cvz-clan-members     | Create membership for an existing user   |
| PATCH  | /cvz-clan-members/:id | Update the member's editable progression |

### Linked accounts

The administrative editor lists eligible existing accounts by username and submits the selected ID as `main_account_id`. It excludes the edited account and accounts whose `secondary_account_id` belongs to another user. The complete API list supplies these choices independently of the visible name-search results. A current main account outside the eligible list remains selectable by its original ID, preserving existing links.

Creating or changing a link sends its ID; an unchanged selection omits the field. Clearing an existing link sends `main_account_id: null`. The editor displays API field errors beside the selector and retains the selection after a failed submission. The API remains responsible for authorization and relationship validation.

User cards resolve `main_account_id` and `secondary_account_id` to usernames using the complete available list, including accounts hidden by search. An unavailable related account appears as “Fuera del ámbito disponible”. The raw ID fallback is restricted to the editor's existing selection. Local saves and subsequent list refreshes reconcile the displayed relationships. This feature uses the existing user endpoints and does not add account switching.

### Administrative log inspection

`/admin/logs` requires both the ADMIN role and ADMIN scope, independently of administration-mode selection. The page lists UTC log dates from `GET /logs` and reads records for the selected date, page and optional severity (`debug`, `info`, `warn` or `error`). The API owns authorization and log filtering. The shared home link remains available.

Each record shows its timestamp, level, message, service, source and event, with an optional HTTP path. Context and structured error data appear in expandable details. The page handles date/record loading, API failures, unavailable dates and empty filtered results.

Changing the date or severity resets the page to one. Previous/next controls follow the API pagination metadata; a page beyond the new last page falls back to the last valid page. When refreshed dates no longer contain the current date, the first available date is selected with page one.

The in-memory cache is keyed by account ID, date, page and level. Revisited pages and the “Actualizar” action can send their cached ETag; refresh reloads dates and revalidates the selected page. Response state is matched to the same key, and effect cleanup ignores stale requests. Logs use HTTP reads and manual refresh; the existing WebSocket entity remains `users`.

### Town character catalog

`/cat-vs-zombies` is the main page and replaces the initial collection placeholder. The page waits for session restoration and enables `GET /town-characters` only when the user has the CVZ role. ADMIN without CVZ does not fetch the catalog, including when administration mode is enabled. Account-keyed catalog state resets on account changes.

Each card shows the character name and its gifts, including friendship points and non-null gem/gold costs. Characters without gifts have an explicit empty message. Nullable interaction dates drive independent conversation/gift completion states and the latest-date display. Cards also show WebP portraits with a local fallback. Administration mode exposes character editing/deletion only for accounts with both ADMIN and CVZ. Data and API errors are used directly without client schema validation or a bundled sample catalog.

The page reuses the shared navigation search and displays loading, API failure, empty-list and no-match states. Cards use two columns from 37rem and one column on smaller screens. A single character or search result retains one of the two column widths instead of stretching across the row. The wider layout retains its side margins and gaps. Cards in each row share section heights through CSS subgrid: overview, gifts and controls. Gift titles and lists start together even when one card shows fewer gifts or its last paginated group; arrows remain centered on the visible list and pagination occupies its own area. Named size containers live on the catalog grid so size containment does not disable row subgrids. Portrait and title sizing still follow each card width.

### Character administration and shared gifts

Character creation, editing and deletion require both ADMIN and CVZ plus the interface's administration mode. A plus button opens creation; cards provide edit/delete actions. If the character list fails, the existing UUID-based editing/deletion forms remain available to eligible administrators. Character deletion removes its associations and interactions while preserving shared gift definitions.

For ADMIN+CVZ accounts, the town page loads `GET /gifts` and shares its versioned result with the character editor, which selects existing shared gifts by ID and assigns friendship points per character. Selecting or removing gifts updates the character's complete selection on save. An unchanged selection is omitted; an unchanged character does not trigger a write. Creation sends `gifts`, including an empty array when appropriate. API relation errors are displayed beside their indexed fields.

Each selection row offers “Nuevo regalo” and “Editar regalo compartido”. These open a separate form beside the character form. The gift form edits only the shared name and optional gem/gold costs; it never sends friendship points. Empty cost inputs become null, while zero remains zero. Creation uses `POST /gifts`; editing uses a partial `PATCH /gifts/:id` and skips unchanged data. The result is selected immediately and both catalogs are revalidated. Editing a shared gift updates every visible occurrence while preserving each character's points.

On wide screens, the shared gift form appears beside the character form with aligned tops and equal column widths. Narrow screens stack the forms. Gift selections inside the character form use up to two columns when its own available width permits it, and one column when space is limited. Resizing and opening the gift editor retain the current draft.

Gift saves are independent of character saves: a gift already saved in the catalog remains there if character editing is cancelled or later fails. The interface explains that separation and retains failed form values and API errors for retry. Removing a selection does not delete the shared gift. Validation, duplicate checks and authorization remain in the API; character requests contain only `{ gift_id, friendship_points }` associations rather than nested gift definitions.

Gift notices invalidate the shared catalog when their version differs from the last applied HTTP snapshot. Pending notices queue another read during an in-flight request. Successful local saves also refresh without waiting for a notice; optimistic data has no snapshot version until the next complete HTTP response. Reconnection acknowledgements force a gift refresh. Changed applied gift versions refresh the loaded characters. No character/relation socket is introduced. This screen uses the existing full-selection character update; standalone association actions and global gift deletion are outside this change.

### Shared events

Both character and squad-cat editors offer the same event list and actions to create an event or edit the selected shared event. Options show the name and date range; event names may repeat, so selections use IDs. The shared editor uses a themed dialog and normal API field feedback, preserving the parent form's unsaved values. Events are saved independently: a newly saved event becomes selected, while assigning or removing the relationship happens only when saving the character or cat. Changing an existing event's metadata refreshes the displayed catalog.

The web consumes `GET /cvz-events` as a direct array and `POST /cvz-events` and `PATCH /cvz-events/:id` as complete event records. HTTP event management uses `/cvz-events`; `/events/:id` remains the WebSocket session path. These management endpoints require both ADMIN and CVZ; ordinary CVZ viewers use the nested event metadata already returned with each resource and never request the protected event list. The event editor does not validate API data or impose client-side date-range/uniqueness rules; the API owns validation.

Each resource response includes nullable `event_id` and `event: { id, name, start_date, end_date }`. Dates remain `YYYY-MM-DD` strings without timestamp conversion. Create/update requests send the selected event ID or `null` to remove it; omitted IDs preserve existing associations in partial edits, including manual-ID workflows. Resource names remain unchanged when saved; the shared display formatter appends ` - event.name` in cards, search and squad portraits.

Town characters without an event stay visible. Associated town characters appear only when the current UTC calendar date falls between the event's start and end dates, including both days. The existing midnight refresh also reevaluates event availability. Squad cats remain visible regardless of event dates. No event deletion, additional socket subscription or persistence layer is introduced.

### Character portraits and image uploads

Character cards request `GET /town-characters/:id/image` through the same-origin client and display the returned Blob using an object URL. The local `default-char.webp` is shown while loading and when the image is unavailable, the request fails or decoding fails. Its URL follows Vite's `BASE_URL`. The portrait effect ignores late responses after cleanup and revokes each created object URL when the portrait unmounts or reloads.

The existing add/edit form includes an optional file selector for JPEG, PNG and WebP images, with the API's 5 MiB limit displayed beside it. Image writes require both ADMIN and CVZ and the existing administration-mode controls; public image access does not make the catalog public. Format, size and image-content validation remain in the API. Uploads use the original file as a raw body with its MIME type, following the forum upload convention. Conversion to WebP remains in the API.

A save writes changed character details first, then uploads the selected file using the returned ID. An image-only edit skips the details request, including editing by a known UUID when the list is unavailable. Successful uploads return 204 without JSON parsing and increment that character's portrait version so the card reloads its image.

If details succeed but the upload fails, the form retains the saved character and locks its detail fields. The user can retry or replace the selected image without repeating creation/update, or finish without an image while preserving the saved details. The current shared-gift selection, independent gift editor, versioned cache and responsive columns remain part of the same form workflow.

### Daily town interactions

CVZ accounts can register a conversation or gift for each character outside administration mode. Each action sends only its corresponding current UTC date to `PATCH /town-characters/:id/interactions`. The API returns the character ID and both nullable interaction dates; the page updates that character immediately and revalidates the list over HTTP.

Cards display “Última conversación” and “Último regalo”, using “Sin registro” for missing values. Conversation and gift actions use separate colors; the corresponding half of the card border changes when that action is complete today. Completed actions are hidden independently. Both actions in the affected card are disabled during submission, and shared API feedback preserves field/general errors for retry.

A local UTC-day hook schedules the next UTC midnight, re-arms when the day changes and clears its timer on unmount. At rollover the completion states are recalculated from the stored dates and the actions become available again, without polling or a character socket. Clicking an action reads the current UTC date rather than reusing a previous render's date. Validation of permitted dates and access remains in the API; no backdating or undo controls are introduced.

Administration mode keeps the interaction dates visible but hides registration actions. Account-keyed catalog state and existing session guards isolate each user's interactions. Image loading, versioned shared gifts, search and character-management workflows remain unchanged.

### Town filters and gift pages

The floating filter menu combines today's conversation state, today's gift state and gift type with the shared name search. Available gift types come from the characters matching the name and interaction filters, before applying the gift selection. If that selection disappears from the available options, it resets to all gifts.

Each character's gifts are sorted by gems ascending, then gold ascending, treating missing costs as zero. Sorting preserves the API arrays. Cards show up to four gifts per group in two columns. Left/right arrows are centered beside the gifts; filled and unfilled dots below indicate the current group and allow direct navigation. Controls appear only when another group exists, and the page falls back to the last available group when gifts are removed. Empty characters retain their explicit message. These display controls do not change the add/edit form's gift selections.

### Squad cat catalog

`/cat-vs-zombies/squad-cats` shares the game navigation with the town page. Only accounts with the CVZ role request `GET /squad-cats`; guests and accounts missing that role see the sign-in message. The list starts over HTTP independently of socket readiness and combines shared name search with a rarity filter. Empty and failed responses use the existing status and API feedback components.

Cards display the API base attack, attack speed, critical chance, range and skills. Skill effects appear in two columns, with their associated durations and maximum values kept together. Damage multipliers use one decimal in the presentation. Rarity sets the border and subtle shadow; portraits load from `GET /squad-cats/:id/image`, using the local WebP fallback on failure and releasing object URLs on cleanup. The Vite development and preview proxies forward the same-origin squad endpoints alongside existing API routes.

The direct `GET /squad-cats` array includes `skills` and nested `skins`; the nested skins omit `cat_id`. Cards display each skin's name and attack percentage, retaining explicit zero bonuses, and request its image through `GET /squad-cat-skins/:id/image` using the skin's own ID. Empty skill/skin arrays have explicit messages. Skin images share the portrait fallback and object URL cleanup. CVZ accounts use the nested data without requesting the independent administrative skin catalog.

The catalog displays base values and skin metadata; listed bonuses do not change the base attack. Power calculation belongs to the next stage; no power score is displayed. Star and skin selections are local simulations described below. Switching administration mode while viewing this catalog keeps the current game page.

Squad cards share overview, skill and skin/action rows with their neighbor. Statistics panels, the star summary, skills and skins stay aligned when their contents have different heights, including different star levels, bonuses or skill counts. Each catalog row sizes independently, and narrower cards keep the stacked layout. Attack uses a recognizable sword silhouette shared by the statistic and skill effects.

### Star and skin simulation

Each cat has five star controls. Selecting a level compares that level's statistics; selecting the active level returns to zero stars. Fusion gold cost appears only above zero stars, using the cat's rarity and selected level. A separate total beneath it sums the costs from a starting level selected with smaller star controls up to the cat's selected level, excluding steps already completed. Selecting the active starting star returns to zero; levels above the target are disabled. Attack scales with stars; cadence, critical chance and range keep their received base values. Skill percentages, damage multipliers and cooldown follow the star table while effect durations remain unchanged.

| Stars | Attack factor | Skill factor | Cooldown reduction |
| ----: | ------------: | -----------: | -----------------: |
|     0 |             1 |            1 |                 0% |
|     1 |           1.4 |         1.08 |                 0% |
|     2 |           1.8 |         1.18 |                 6% |
|     3 |           2.3 |         1.30 |                 6% |
|     4 |           3.2 |         1.45 |                12% |
|     5 |             4 |         1.70 |                20% |

Skins appear in a horizontal row with the image on the left and the name above its bonus on the right. Options share the tallest option’s height. Clicking the active option again removes that skin, restoring the original portrait and removing its attack bonus in both the card and the shared squad. A clear icon beside “Skins” appears only while a skin is selected and restores the original cat image without a bonus. Cats without available skins hide this section in the normal view; administration mode retains it for creation. Each skin option uses its own image and API `attack_percentage`. The active option has the rarity-colored border. On narrow cards the row scrolls horizontally. Keyboard buttons expose their selected state, and the existing edit/delete actions remain available separately in administration mode.

The simulator keeps the existing calculation: star attack is `attack × attackMultiplier`, the skin adds `floor(starAttack × attack_percentage / 100)`, and total attack is their sum. Zero and fractional API bonuses are preserved. The breakdown shows the star-scaled base and the added skin attack. Calculations retain precision except for the skin truncation; integer attack is rounded for presentation. For Phantom at one star, 67 × 1.4 = 93.8, a 10% skin adds 9, and 102.8 displays as 103. Damage multipliers display one decimal; skill percentages round only in the starred presentation.

`AppContextProvider` shares star counts and selected skin IDs between routed views. Search, rarity filtering, page navigation and administration-mode changes do not discard those selections. They live in memory, reset on application reload and send no mutation or new socket subscription. Removed skins restore the original appearance and clear the skin bonus. The API remains the source for skin definitions and bonuses; no fixed 10% checkbox is used.

### Squad and equipment

The Escuadrón button appears in the header before name search on the squad-cat page. Each card can add or remove that cat with a centered button at the top of its portrait/name panel, retaining normal inner spacing. The shared context keeps up to five distinct members; once full, remaining add actions are disabled while existing members can still be removed. The menu shows their active skin portraits, rarity outline/shadow and selected stars, with a remove control over each image.

The same menu applies or clears global equipment percentages. Equipment affects only current squad members: attack equipment is `(starAttack + truncatedSkinBonus) × attackPercent / 100`, and cadence equipment is `baseCadence × attackSpeedPercent / 100`. Both are added to their corresponding values; critical chance, range and skills are unaffected. Member cards show base, skin and equipment separately. Cats outside the squad retain their star/skin simulation without equipment totals or breakdowns; adding or removing a member updates these values immediately. Integer attack presentation keeps the displayed contributions consistent with the displayed total while calculations retain precision.

Membership, equipment, stars and selected skin IDs use one AppContextProvider. Filtering never removes members: synchronization uses the full HTTP list. Successful cat edits refresh member data; main-image uploads refresh the affected member portrait. Skin edits and image reloads share the same latest metadata and image counters as the cards. Removing a skin restores the original image, and deleting a cat removes it from the squad. None of these local simulation controls sends a mutation or opens another socket; actual administration continues to use its existing API routes.

### Squad cat and skin administration

Administration controls require both ADMIN and CVZ roles and enabled administration mode. ADMIN alone and scope values do not substitute for either role. The plus button creates cats; existing cats can be edited or deleted. When the character list fails, eligible managers can update a cat by UUID without requesting a nonexistent detail endpoint.

The cat form submits changed fields only. Sending skills replaces the complete collection, preserving unchanged skills and all their supported effects; an empty collection removes them. Optional effects omitted from a submitted skill are removed, while explicit zero values are retained. Skills use stable row keys independent of editable names. Shared API feedback keeps field errors and drafts for retry, and validation remains in the API.

Each cat exposes separate skin creation and each nested skin has edit/delete controls. Creation sends the existing cat's ID, skin name and attack percentage to `/squad-cat-skins`; updates send only changed name/percentage fields and preserve the owner. Skin saves never submit the cat's skills or modify base attack. These controls use the nested data already available in the catalog rather than loading an additional standalone skin list. Mutation responses update the owning cat's nested skins and trigger HTTP revalidation.

Cat and skin images are optional raw JPEG, PNG or WebP uploads of up to 5 MiB. The frontend sends the original file and MIME type, while API validation and conversion keep stored portraits in WebP. Metadata is saved first, and a skin upload uses the skin ID returned by its creation. Image-only changes skip JSON mutations. If metadata succeeds but image upload fails, the form locks the saved fields and offers upload-only retry or finishing without an image. Successful uploads reload only the corresponding portrait. JSON and empty 204 responses use the existing transport.

Deletion confirmations distinguish a cat with all its skills, skins and images from a single skin with its image. Missing-record responses refresh the list and close stale editors. Existing search, rarity filtering, session isolation and HTTP-only squad synchronization remain in use.

### Shared name search

`NameSearch` owns its query, filters the supplied complete list and publishes the resulting items through a state callback. It performs trimmed substring matching after removing accents and normalizing case. The component renders its search button and popover into the navigation target, focuses the input when opened and offers an explicit clear button that restores all results and refocuses the input. Incoming list updates are filtered using the current query. Search resets when its page unmounts.

## Technical stack

- React 19 and React DOM
- React Router 8
- TypeScript 6 with strict application checks
- Vite 8 and its React plugin
- ESLint 10 with TypeScript and React Hooks rules
- Prettier 3
- pnpm with a dependency lockfile

## Installation

### Prerequisites

- Node.js; this version was verified with 24.22.3
- pnpm; this version was verified with 12.23.0
- A modern web browser

### Setup

From the cloned repository:

```bash
cd brotherhood-web
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

Open the URL printed by Vite. The development command binds to `0.0.0.0`, allowing access from other devices when the host network permits it.

Configure the Vite development and preview proxy target in `.env`:

```env
API_BROTHERHOOD_TARGET=http://127.0.0.1:3000
```

Vite reads `API_BROTHERHOOD_TARGET` when loading development or preview configuration and defaults to `http://127.0.0.1:3000`. Both servers forward `/auth`, `/users`, `/socket-sessions`, `/logs`, `/town-characters`, `/gifts`, `/cvz-events`, `/squad-cats`, `/squad-cat-skins` and their subpaths to that target. A compatible `brotherhood-api` instance is required to exercise login, restoration, logout, account updates, user administration, log inspection, town administration, shared gifts, squad cats, skin images and socket sessions.

They also proxy `/events/` with WebSocket support and `changeOrigin: true`.

The setting belongs to the Vite server, not browser-side code or a runtime variable read by the static production build. Real `.env` files remain excluded from Git.

## Production build

```bash
pnpm build
pnpm preview
```

The build checks TypeScript and generates the static application in `dist/`. The preview command serves that build locally for inspection.

For production, serve `dist/` through a static web server. Configure an `index.html` fallback for application routes so direct navigation and browser reloads reach React Router. Vite preview is intended for local build inspection. Forward `/auth`, `/users`, `/socket-sessions`, `/logs`, `/town-characters`, `/gifts`, `/cvz-events`, `/squad-cats`, `/squad-cat-skins` and their subpaths to `brotherhood-api` on the same origin before applying the SPA fallback. Forward `/events/:id` as a WebSocket connection with HTTP/1.1 and the `Upgrade` and `Connection` headers. HTTPS deployments require wss on the browser-facing connection. Apply the same upgrade support to any outer reverse proxy. The static build does not provide these production proxies. Configure the backend application origin (`APP_ORIGIN`) for the deployed web origin so its cookie policy matches the web application.

## Quality checks

```bash
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

To apply formatting:

```bash
pnpm format
```

Run `pnpm test` for the Node test suite, which covers zero-star skill rendering, precise Phantom attack, API skin percentages, attack-only star scaling and percentage equipment without early rounding, plus event request payloads, date-only fields, explicit relationship removal, API validation feedback and event display names. Other workflows retain the focused verification checks described below. The available checks cover lint rules, formatting, TypeScript compilation and production bundling. Browser checks cover system preference changes, responsive layout, asset loading and navigation. Focused checks with an injected fetch implementation verify the transport response/error contract; static rendering checks verify field feedback. Focused session checks cover shared concurrent requests, stale generations, refresh handling and logout ordering. Browser checks cover restoration, credential failures, login, password visibility, administration mode and logout. Account checks cover guest redirects, unchanged-name suppression, username synchronization during refresh, password request/reset behavior and API validation/permission feedback. Socket checks cover acknowledgement, notification delivery, failed-session cleanup, renewal/reconnect behavior and ADMIN gating; an isolated list consumer checks immediate loading and serialized/version-aware refresh. Controlled browser fixtures verify administrative user creation, editing, confirmed deletion and self-deletion, ADMIN role/scope behavior, API feedback, shared search and clearing, socket-driven refresh with an active query, desktop columns and mobile layout. Focused API/session checks verify CRUD payloads, encoded deletion paths and cleanup without clearing a newer session. Linked-account checks cover creation, changes, unchanged-field omission, explicit unlinking, candidate exclusions, unavailable-account fallbacks, API errors and list refresh while searching. Log checks cover conditional 304 responses and metadata preservation, full-ADMIN eligibility, filters, details, refresh, pagination boundaries, stale results and account-specific cache isolation. Town checks cover CVZ access and request gating, restoration/loading, gift costs and empty/error states, shared search, root/navigation behavior, HTTP proxying and stable one-card widths. Controlled forum fixtures cover administration-mode gates, group/category drafts, lock changes, title search, visual and Markdown editing, binary uploads, partial retries and inline image layout. Portal fixtures verify category sections, creation-date ordering, initial-post previews, access guards and responsive cards. Controlled user/clan fixtures also cover scope-limited role choices, superadmin controls, versioned user responses, independent save buttons, exact BIGINT payloads, zero and false edits, membership conflicts, Markdown copy and mobile layout. These checks complement interoperability testing against a deployed backend.

Focused shared-gift checks verify the versioned JSON snapshot, string versions above JavaScript’s safe integer range, duplicate-version suppression, queued notices during reads, stale-response rejection after local mutations and forced refresh after reconnect. Browser fixtures cover independent gift saves, character-specific points, API error retention, dual-role permissions and responsive form/selection grids. The shared list-hook regression checks also pass.

Character-image checks verify raw file bytes/MIME, encoded image paths, Blob reads, empty 204 responses and image-specific timeouts. Browser fixtures cover default/missing/invalid-image fallbacks, object URL cleanup, image-only and create-then-upload flows, partial-save retries/replacement/finish, known-ID uploads and shared-gift integration.

Daily-interaction checks cover encoded request paths and partial date bodies, CVZ access, per-action completion/error feedback, administration-mode suppression, local update/revalidation, user isolation and UTC rollover/re-arming without polling.

Squad-catalog checks cover CVZ access, immediate HTTP loading, combined search/rarity filters, base values, effect durations and maxima, zero values and one-decimal damage presentation. Nested-skin checks verify skin-specific image IDs, decimal and zero bonuses, empty arrays, WebP fallback, object URL cleanup, ignored late responses, responsive layouts and development/preview proxy forwarding. The read-only catalog does not load the standalone administrative skin list or send skin mutations.

Responsive browser checks also cover the shared navigation breakpoint, one-row headers, popover dismissal, selected-skin toggling and squad portrait synchronization. Mixed-content fixtures verify aligned card sections with different star levels, skill counts, skin bonuses and the final one-gift page across desktop and mobile widths.

## Project structure

```text
brotherhood-web/
|-- public/assets/
|   |-- dark-background.webp
|   |-- default-char.webp
|   |-- favicon.webp
|   `-- light-background.webp
|-- src/
|   |-- components/
|   |   |-- api-feedback.tsx
|   |   |-- app-context-provider.tsx
|   |   |-- app-dialog.tsx
|   |   |-- delete-dialog.tsx
|   |   |-- forum-category.tsx
|   |   |-- forum-thread.tsx
|   |   |-- forum-message-editor.tsx
|   |   |-- portal-feed.tsx
|   |   |-- cvz-clan-editor.tsx
|   |   |-- cvz-clan-section.tsx
|   |   |-- character-editor.tsx
|   |   |-- game-navigation.tsx
|   |   |-- gift-editor.tsx
|   |   |-- name-search.tsx
|   |   |-- navigation-menu.tsx
|   |   |-- operation-provider.tsx
|   |   |-- password-input.tsx
|   |   |-- protected-route.tsx
|   |   |-- settings-menu.tsx
|   |   |-- squad-cat-card.tsx
|   |   |-- squad-cat-editor.tsx
|   |   |-- squad-cat-skin-editor.tsx
|   |   |-- squad-cat-squad-menu.tsx
|   |   |-- squad-cat-icon.tsx
|   |   |-- squad-cat-portrait.tsx
|   |   |-- theme-provider.tsx
|   |   `-- user-editor.tsx
|   |-- config/
|   |   |-- auth/
|   |   |-- logs/
|   |   |-- socket/
|   |   |-- squad-cats/
|   |   `-- navigation/
|   |       |-- navigation-routes.ts
|   |       `-- router-base-path.ts
|   |-- hooks/
|   |   |-- use-api-list.ts
|   |   `-- use-form-submission.ts
|   |-- pages/
|   |   |-- admin-logs-page.tsx
|   |   |-- admin-users-page.tsx
|   |   |-- cat-vs-zombies-page.tsx
|   |   |-- portal-page.tsx
|   |   |-- forum-page.tsx
|   |   |-- forum-category-page.tsx
|   |   |-- forum-thread-page.tsx
|   |   |-- login-page.tsx
|   |   |-- settings-page.tsx
|   |   |-- squad-cats-page.tsx
|   |   `-- not-found-page.tsx
|   |-- styles/
|   |   |-- app/
|   |   |-- components/
|   |   `-- pages/
|   |-- types/
|   |   |-- app/
|   |   |-- api/
|   |   |-- auth/
|   |   |-- cat-vs-zombies/
|   |   |-- forms/
|   |   |-- forum/
|   |   |-- logs/
|   |   |-- operation/
|   |   |-- search/
|   |   |-- socket/
|   |   |-- squad-cats/
|   |   |-- theme/
|   |   |   `-- theme-context.ts
|   |   `-- users/
|   |-- utils/
|   |   |-- api-utils.ts
|   |   |-- auth-utils.ts
|   |   `-- ui-utils.ts
|   |-- App.tsx
|   `-- main.tsx
|-- tests/components/
|   `-- squad-cat-card.test.mjs
|-- .env.example
|-- AGENTS.md
|-- CLAUDE.md
|-- ai-context.md
|-- index.html
|-- LICENSE
|-- package.json
|-- pnpm-lock.yaml
|-- vite.config.ts
`-- README.md
```

## Key decisions

- **System-driven theme:** the interface follows operating system preference changes through a shared React context.
- **Shared navigation layout:** routed pages render within a common shell through React Router's `Outlet`.
- **Centralized route configuration:** route paths, labels and the Vite-derived router base live in `src/config/navigation`.
- **WebP visual assets:** the shell uses separate light/dark backgrounds and a WebP favicon.
- **Static CSS by responsibility:** shell, component and page styles remain in `src/styles`.
- **Strict application typing:** TypeScript checks run before generating the production build.
- **Injected HTTP dependency:** the transport receives fetch instead of constructing a separate networking layer.
- **Same-origin requests:** cookies and relative HTTP paths belong to the application origin; the Vite proxy target remains a server-side setting.
- **Shared error presentation:** forms reuse one feedback component and retain API field details instead of duplicating error mapping.
- **Cookie-owned session:** browser cookies carry the session; React keeps user/session metadata rather than storing tokens.
- **Session-aware retries:** generation/revision checks coordinate renewal and prevent stale request results from crossing account sessions.
- **Account-scoped administration mode:** switching accounts does not carry an enabled administration mode to another account.
- **Session-consistent account edits:** a successful username update immediately changes the active session metadata and survives a concurrent refresh for that account.
- **Independent account forms:** username and password changes have separate submission/error state, with password fields reset only after a successful change.
- **One channel owner:** ApiUtils owns WebSocket sessions and transport; OperationProvider binds that lifecycle to the authenticated ADMIN account.
- **Independent list loading:** the initial HTTP request does not wait for a socket connection or subscription acknowledgement.
- **Version-aware revalidation:** notifications and local mutations coordinate serialized list refreshes instead of introducing polling.

- **Reusable search presentation:** the shared component owns query normalization, filtering, clear behavior and header placement.
- **API-owned permissions:** the ADMIN route guard and scoped editor controls complement backend authorization.
- **Generation-safe self-deletion:** deletion closes the affected session without clearing a newer login.
- **Complete relationship source:** account options and displayed related names use the complete API list independently of search.
- **Explicit link updates:** unchanged links are omitted; removing an existing link sends null through the existing user endpoint.
- **Full-ADMIN log access:** both role and scope gate the route and menu entry; backend authorization remains authoritative.
- **Account-specific log caching:** conditional page responses are stored by account, date, page and level.
- **Restricted town reads:** only CVZ accounts request the character catalog; management and gift reads additionally require ADMIN, with administration mode gating the controls.
- **Stable card widths:** the desktop/tablet grid keeps two columns even with a single character or search result.

- **Shared gift definitions:** names and costs are global; character relations contain only gift IDs and character-specific points.
- **Independent mutations:** saving a shared gift does not submit or discard the character draft.

- **Responsive editing:** character and shared-gift forms sit side by side when space permits, while gift selections adapt to the character form’s available width.

- **Image-specific transport:** Blob reads and raw JPEG/PNG/WebP writes reuse the same-origin client with a longer timeout.
- **Preserved partial saves:** failed image uploads retain saved details and allow upload-only retry.

- **Read-only squad catalog:** CVZ reads include nested skills and skins; each skin image uses its own ID, without requesting the administrative skin list or adding notification entities.

- **UTC daily state:** conversation and gift completion are independent and compared against the UTC day; only the API validates submitted dates.

## Scope and verification notes

- The implemented routes are the home portal, forum, town and squad cat catalogs, login, protected account settings, administrative users, administrative logs and wildcard not-found page. Town creation/editing/deletion and shared-gift creation/editing are included. WebP character portraits and image uploads are included. Daily conversations/gifts are included. Global gift deletion and standalone gift-association actions remain outside this version. The squad-cat catalog includes cat/skin administration and star/skin simulation. Squad membership and global equipment are included; visible power remains outside this version. Linked accounts are managed through the administrative user screen; account switching is outside this scope. User cards include general information and independent CVZ clan progression. User lists consume the notification channel and list hook; character and squad-cat sockets are not introduced.
- The system theme controls the shared shell, header, backgrounds and catalog cards. The former collection placeholder and its stylesheet have been removed.
- The build generates static assets. Production hosting and server deployment are separate responsibilities.

## Contributing

Read [ai-context.md](ai-context.md) before making changes. It defines the repository's code, typing, documentation and verification conventions. [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) point development assistants to those instructions.

## License

This project is licensed under the [MIT License](LICENSE).
