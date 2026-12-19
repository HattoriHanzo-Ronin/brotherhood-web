# Brotherhood Web

[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Brotherhood Web is the web application for the Brotherhood platform, built with React, TypeScript and Vite. This initial version provides the application shell, browser routing and the project tooling.

## Why this project?

The repository establishes a shared foundation for the Brotherhood web interface. Pages use a common layout and navigation, while components, configuration and styles are organized by responsibility so new features can extend the application incrementally.

## Features

| Area       | Capabilities                                                                      |
| ---------- | --------------------------------------------------------------------------------- |
| Navigation | Shared header, active home link and browser history through React Router          |
| Home       | Initial collection page with an empty state                                       |
| Routing    | Home route and a not-found page with a link back to the start                     |
| Layout     | Responsive spacing, system fonts and visible keyboard focus for links             |
| Tooling    | Strict TypeScript, ESLint, Prettier, Vite development server and production build |

The interface is in Spanish. The initial home still displays the original “Web NFT” branding and “Colección NFT” placeholder. Authentication, API communication and game catalogs belong to later implementation stages.

## Application flow

```mermaid
flowchart TD
    Browser[Browser] --> Router[BrowserRouter]
    Router --> Layout[Shared navigation and layout]
    Layout --> Route{Requested route}
    Route -->|/| Home[Collection empty state]
    Route -->|Other paths| NotFound[Page not found]
    NotFound -->|Back to start| Home
```

## Architecture

`src/main.tsx` mounts the application in React Strict Mode and configures `BrowserRouter`. `src/App.tsx` defines the routes and shared layout, with page content rendered through an `Outlet`.

| Layer                   | Responsibility                                                 |
| ----------------------- | -------------------------------------------------------------- |
| `src/main.tsx`          | Mount React, configure the router and load shared shell styles |
| `src/App.tsx`           | Define routes and compose the shared navigation layout         |
| `src/pages`             | Render the home and not-found screens                          |
| `src/components`        | Provide shared interface components                            |
| `src/config/navigation` | Centralize route paths and labels                              |
| `src/styles`            | Organize static styles by layout, component and page           |

The router uses Vite's `BASE_URL` as its basename. The default configuration serves the application from `/`.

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

- Node.js; the baseline was verified with version 24.22.3
- pnpm; the baseline was verified with version 12.23.0
- A modern web browser

### Setup

From the repository directory:

```bash
cd brotherhood-web
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. The development command binds to `0.0.0.0`, allowing access from other devices when the host network permits it.

This initial version does not require environment variables or a running backend.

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

The baseline has no automated test suite. The available checks cover lint rules, formatting, TypeScript compilation and production bundling.

## Project structure

```text
brotherhood-web/
|-- src/
|   |-- components/
|   |   `-- navigation-menu.tsx
|   |-- config/
|   |   `-- navigation/
|   |       `-- navigation-routes.ts
|   |-- pages/
|   |   |-- home-page.tsx
|   |   `-- not-found-page.tsx
|   |-- styles/
|   |   |-- app/
|   |   |-- components/
|   |   `-- pages/
|   |-- App.tsx
|   `-- main.tsx
|-- AGENTS.md
|-- CLAUDE.md
|-- ai-context.md
|-- eslint.config.js
|-- index.html
|-- LICENSE
|-- package.json
|-- pnpm-lock.yaml
|-- tsconfig.app.json
|-- tsconfig.json
|-- tsconfig.node.json
|-- vite.config.ts
`-- README.md
```

## Key decisions

- **Shared navigation layout:** pages render within a common shell through React Router's `Outlet`.
- **Centralized route configuration:** navigation paths and labels live in `src/config/navigation`.
- **Static CSS by responsibility:** shell, component and page styles remain in `src/styles`.
- **Strict application typing:** TypeScript checks run before generating the production build.
- **Incremental implementation:** documentation describes the functionality present in this repository at each stage.

## Contributing

Read [ai-context.md](ai-context.md) before making changes. It defines the repository's code, typing, documentation and verification conventions. [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) point development assistants to those instructions.

## License

This project is licensed under the [MIT License](LICENSE).
