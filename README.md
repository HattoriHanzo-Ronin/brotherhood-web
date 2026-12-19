# Brotherhood Web

[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Brotherhood Web is the web application for the Brotherhood platform, built with React, TypeScript and Vite. Its shared application shell provides system light/dark themes, responsive backgrounds and browser navigation. Typed HTTP transport and reusable form helpers establish the API communication infrastructure.

```mermaid
flowchart LR
    User[User] --> App[Brotherhood Web]
    App --> Home[Collection home]
    App --> NotFound[Not-found page]
    System[System color preference] --> Theme[ThemeProvider]
    Theme --> App
```

## Why this project?

The repository provides a common foundation for the Brotherhood web interface. Routed pages share navigation, theme colors and layout, while components, configuration, types and styles are organized by responsibility.

The current version establishes the themed shell and shared API/form infrastructure. The home page displays an initial collection empty state; it does not fetch collection data.

## Features

| Area           | Capabilities                                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Theme          | Follow the system light/dark preference and react to preference changes while the page is open                  |
| Appearance     | Separate light and dark WebP backgrounds, shared color variables and a Brotherhood favicon                      |
| Navigation     | Sticky shared header, active home link and browser history through React Router                                 |
| Routing        | Home route and a not-found page with a return link                                                              |
| Layout         | Responsive spacing, system fonts and visible keyboard focus                                                     |
| Tooling        | Strict TypeScript, ESLint, Prettier, Vite development server and production build                               |
| HTTP transport | Injected fetch client, typed JSON/empty responses, same-origin cookies, request timeout and normalized failures |
| Form feedback  | Shared submission state, field error rendering, text value extraction and form styles                           |

The interface is in Spanish. The initial home retains the “Colección NFT” heading and its empty-state message.

## Application flow

```mermaid
flowchart TD
    Start[Application starts] --> Router[BrowserRouter]
    Router --> Provider[ThemeProvider reads system preference]
    Provider --> Layout[Shared navigation and layout]
    Layout --> Route{Requested route}
    Route -->|/| Home[Collection empty state]
    Route -->|Other paths| NotFound[Page not found]
    NotFound -->|Back to start| Home
    Preference[System preference changes] --> Provider
```

| Route       | Screen                            |
| ----------- | --------------------------------- |
| `/`         | Initial collection home           |
| Other paths | Page not found with a return link |

The HTTP and form components are infrastructure at this stage. Neither routed page makes API requests.

## Architecture

`src/main.tsx` mounts the application in React Strict Mode with `BrowserRouter`, `ThemeProvider` and `App`. `src/App.tsx` defines the routes and shared layout, with page content rendered through an `Outlet`.

```mermaid
flowchart TD
    Main[main.tsx] --> Router[BrowserRouter]
    Router --> Theme[ThemeProvider]
    Theme --> App[App routes]
    App --> Layout[NavigationLayout]
    Layout --> Navigation[NavigationMenu]
    Layout --> Pages[Page through Outlet]
    Theme --> Preference[matchMedia and useSyncExternalStore]
```

| Layer                   | Responsibility                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `src/main.tsx`          | Mount React, compose the router and theme provider, and load shell and form styles |
| `src/App.tsx`           | Define routes, apply the theme to the shell and compose the navigation layout      |
| `src/components`        | Provide navigation, the theme provider and reusable API feedback                   |
| `src/config/navigation` | Centralize route paths, labels and the router base path                            |
| `src/pages`             | Render the home and not-found screens                                              |
| `src/hooks`             | Manage shared form submission state                                                |
| `src/utils`             | Implement HTTP transport and form value helpers                                    |
| `src/types/api`         | Define request, response and feedback contracts                                    |
| `src/types/theme`       | Define the theme mode and context contract                                         |
| `src/styles`            | Organize static styles by layout, component and page                               |

### System theme

`ThemeProvider` reads `matchMedia("(prefers-color-scheme: dark)")` and subscribes to its change events through `useSyncExternalStore`. `useTheme` exposes the current mode to the navigation layout, which sets `data-theme` on the application shell.

Shell CSS variables define the colors and select the corresponding WebP background. The provider follows the system setting without a manual theme selector or saved preference.

### Navigation and base path

`NavigationMenu` renders the shared header and receives its contents through `children`. The layout owns the home link, while `Outlet` renders the active page below the header.

`ROUTER_BASE_PATH` passes Vite's `BASE_URL` to `BrowserRouter`. The default configuration serves the application from `/`.

### HTTP transport and errors

`ApiUtils` receives a `fetch` dependency through its constructor, defaulting to the browser implementation. Its typed request overloads support JSON results and explicitly empty successful responses.

```mermaid
flowchart LR
    Caller[Request caller] --> Client[ApiUtils request]
    Client --> Fetch[Injected fetch]
    Fetch --> Result{HTTP result}
    Result --> Success[Typed JSON or empty success]
    Result --> Failure[Normalized error with available status and details]
```

Requests use relative same-origin paths, `credentials: "same-origin"`, `cache: "no-store"` and a 10-second timeout. JSON bodies are serialized with the corresponding content type. JSON successes retain the optional `Data-Version` header for future list consumers.

Network failures become `NETWORK_ERROR`; unreadable HTTP error bodies use `HTTP_ERROR`; unreadable successful JSON responses become `RESPONSE_READ_ERROR`. API-provided error codes, messages and field details are preserved, with the HTTP status attached.

There are no domain endpoint methods yet. `request` is temporarily `protected` so the transport-only stage compiles under strict unused-member checks; it becomes `private` when the first domain methods consume it.

### Shared form feedback

`useFormSubmission` clears the previous error, tracks submission state, retains normalized API failures and clears the busy state in a `finally` block. `ApiFeedback` renders field details or general errors with an alert role. Its field matching supports nested paths and an exact-match option, while general feedback can exclude fields already rendered beside an input.

`UiUtils.readFormValue` reads a form entry as text and returns an empty string when the field is absent. Shared CSS supplies form panels, fields, actions, notices and error styling. Request validation remains the API's responsibility.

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

The optional environment template reserves the server-side Vite proxy setting:

```env
API_BROTHERHOOD_TARGET=http://127.0.0.1:3000
```

The current Vite configuration has empty development and preview proxy maps. It does not read this setting or forward API routes yet; destination loading is introduced with the first domain endpoints. Copying the template is optional at this stage, and the existing pages require no backend.

The setting is intended for the Vite server, not browser-side code or the production build. Real `.env` files remain excluded from Git.

## Production build

```bash
pnpm build
pnpm preview
```

The build checks TypeScript and generates the static application in `dist/`. The preview command serves that build locally for inspection.

For production, serve `dist/` through a static web server. Configure an `index.html` fallback for application routes so direct navigation and browser reloads reach React Router. Vite preview is intended for local build inspection. Once API-backed routes are introduced, the production server must forward their relative HTTP paths to `brotherhood-api` on the same origin; the static build does not provide that proxy.

## Quality checks

```bash
pnpm lint
pnpm format:check
pnpm build
```

To apply formatting:

```bash
pnpm format
```

This version has no automated test suite. The available checks cover lint rules, formatting, TypeScript compilation and production bundling. Browser checks cover system preference changes, responsive layout, asset loading and navigation. Focused checks with an injected fetch implementation verify the transport response/error contract; static rendering checks verify field feedback.

## Project structure

```text
brotherhood-web/
|-- public/assets/
|   |-- dark-background.webp
|   |-- favicon.webp
|   `-- light-background.webp
|-- src/
|   |-- components/
|   |   |-- api-feedback.tsx
|   |   |-- navigation-menu.tsx
|   |   `-- theme-provider.tsx
|   |-- config/navigation/
|   |   |-- navigation-routes.ts
|   |   `-- router-base-path.ts
|   |-- hooks/
|   |   `-- use-form-submission.ts
|   |-- pages/
|   |   |-- home-page.tsx
|   |   `-- not-found-page.tsx
|   |-- styles/
|   |   |-- app/
|   |   |-- components/
|   |   `-- pages/
|   |-- types/
|   |   |-- api/
|   |   `-- theme/
|   |       `-- theme-context.ts
|   |-- utils/
|   |   |-- api-utils.ts
|   |   `-- ui-utils.ts
|   |-- App.tsx
|   `-- main.tsx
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
- **Same-origin requests:** cookies and relative HTTP paths belong to the application origin; the future Vite proxy target remains a server-side setting.
- **Shared error presentation:** forms reuse one feedback component and retain API field details instead of duplicating error mapping.

## Scope and verification notes

- The implemented routes are the initial home and wildcard not-found page. The transport/form infrastructure is present, while authentication, domain API methods, active proxy routes and game catalogs are outside the current version.
- The system theme controls the shared shell, header and backgrounds. The initial collection placeholder retains its existing page-specific styles.
- The build generates static assets. Production hosting and server deployment are separate responsibilities.

## Contributing

Read [ai-context.md](ai-context.md) before making changes. It defines the repository's code, typing, documentation and verification conventions. [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) point development assistants to those instructions.

## License

This project is licensed under the [MIT License](LICENSE).
