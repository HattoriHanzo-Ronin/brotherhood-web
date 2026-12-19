# Brotherhood Web

[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Brotherhood Web is the web application for the Brotherhood platform, built with React, TypeScript and Vite. Its shared application shell provides system light/dark themes, responsive backgrounds and browser navigation.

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

The current version establishes that foundation. The home page displays an initial collection empty state; it does not fetch collection data.

## Features

| Area       | Capabilities                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Theme      | Follow the system light/dark preference and react to preference changes while the page is open |
| Appearance | Separate light and dark WebP backgrounds, shared color variables and a Brotherhood favicon     |
| Navigation | Sticky shared header, active home link and browser history through React Router                |
| Routing    | Home route and a not-found page with a return link                                             |
| Layout     | Responsive spacing, system fonts and visible keyboard focus                                    |
| Tooling    | Strict TypeScript, ESLint, Prettier, Vite development server and production build              |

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

| Layer                   | Responsibility                                                                |
| ----------------------- | ----------------------------------------------------------------------------- |
| `src/main.tsx`          | Mount React, compose the router and theme provider, and load shell styles     |
| `src/App.tsx`           | Define routes, apply the theme to the shell and compose the navigation layout |
| `src/components`        | Provide the shared navigation container and theme provider                    |
| `src/config/navigation` | Centralize route paths, labels and the router base path                       |
| `src/pages`             | Render the home and not-found screens                                         |
| `src/types/theme`       | Define the theme mode and context contract                                    |
| `src/styles`            | Organize static styles by layout, component and page                          |

### System theme

`ThemeProvider` reads `matchMedia("(prefers-color-scheme: dark)")` and subscribes to its change events through `useSyncExternalStore`. `useTheme` exposes the current mode to the navigation layout, which sets `data-theme` on the application shell.

Shell CSS variables define the colors and select the corresponding WebP background. The provider follows the system setting without a manual theme selector or saved preference.

### Navigation and base path

`NavigationMenu` renders the shared header and receives its contents through `children`. The layout owns the home link, while `Outlet` renders the active page below the header.

`ROUTER_BASE_PATH` passes Vite's `BASE_URL` to `BrowserRouter`. The default configuration serves the application from `/`.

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
pnpm dev
```

Open the URL printed by Vite. The development command binds to `0.0.0.0`, allowing access from other devices when the host network permits it.

This version does not require environment variables or a running backend.

## Production build

```bash
pnpm build
pnpm preview
```

The build checks TypeScript and generates the static application in `dist/`. The preview command serves that build locally for inspection.

For production, serve `dist/` through a static web server. Configure an `index.html` fallback for application routes so direct navigation and browser reloads reach React Router. Vite preview is intended for local build inspection.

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

This version has no automated test suite. The available checks cover lint rules, formatting, TypeScript compilation and production bundling. Browser checks cover system preference changes, responsive layout, asset loading and navigation.

## Project structure

```text
brotherhood-web/
|-- public/assets/
|   |-- dark-background.webp
|   |-- favicon.webp
|   `-- light-background.webp
|-- src/
|   |-- components/
|   |   |-- navigation-menu.tsx
|   |   `-- theme-provider.tsx
|   |-- config/navigation/
|   |   |-- navigation-routes.ts
|   |   `-- router-base-path.ts
|   |-- pages/
|   |   |-- home-page.tsx
|   |   `-- not-found-page.tsx
|   |-- styles/
|   |   |-- app/
|   |   |-- components/
|   |   `-- pages/
|   |-- types/theme/
|   |   `-- theme-context.ts
|   |-- App.tsx
|   `-- main.tsx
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

## Scope and verification notes

- The implemented routes are the initial home and wildcard not-found page. Authentication, API communication and game catalogs are outside the current version.
- The system theme controls the shared shell, header and backgrounds. The initial collection placeholder retains its existing page-specific styles.
- The build generates static assets. Production hosting and server deployment are separate responsibilities.

## Contributing

Read [ai-context.md](ai-context.md) before making changes. It defines the repository's code, typing, documentation and verification conventions. [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) point development assistants to those instructions.

## License

This project is licensed under the [MIT License](LICENSE).
