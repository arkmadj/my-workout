<div align="center">
<img src="https://github.com/Vincenius/workout-lol/blob/main/public/logo.png?raw=true" width=25% height=25% />
<h1>Workout.lol</h1>
<h3><em>The easiest way to create a workout routine</em></h3>
<p>
<img src="https://img.shields.io/github/contributors/Vincenius/workout-lol?style=plastic" alt="Contributors">
<img src="https://img.shields.io/github/forks/Vincenius/workout-lol" alt="Forks">
<img src="https://img.shields.io/github/stars/Vincenius/workout-lol" alt="Stars">
<!-- <img src="https://img.shields.io/github/license/Vincenius/workout-lol" alt="Licence"> -->
<img src="https://img.shields.io/github/issues/Vincenius/workout-lol" alt="Issues">
<img src="https://img.shields.io/github/languages/count/Vincenius/workout-lol" alt="Languages">
<img src="https://img.shields.io/github/repo-size/Vincenius/workout-lol" alt="Repository Size">
</p>
</div>

## About

A free and open-source web app for building workout routines from the equipment you have and the muscles you want to train. You can use it at [workout.lol](https://workout.lol) or host it yourself.

## Features

- **Equipment-based filtering**: choose from 8 equipment types (bodyweight, dumbbell, barbell, kettlebell, band, plate, pull-up bar, bench)
- **Muscle targeting**: pick muscle groups on an interactive body diagram (14 groups)
- **Guided builder**: a step-by-step flow from equipment → muscles → exercises → workout
- **Workout templates**: 7 ready-made routines (Full Body Beginner, Push/Pull Split, …) to start from
- **Exercise library**: exercises with demo videos and difficulty levels (Beginner, Intermediate, Advanced)
- **Workout tracking**: log sets, see your history, and repeat past workouts from a contribution-style calendar
- **Accounts**: email/password, Google or X (Twitter) sign-in; works without an account too, using local storage
- **Public profiles**: share your workout history at `/u/<username>`
- **Dark/light mode** and a responsive layout for mobile and desktop

## Tech Stack

| Area     | Tools                                                    |
| -------- | -------------------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query |
| Backend  | Node.js, Express, Passport.js (local, Google, X)         |
| Database | MongoDB                                                  |
| Testing  | Vitest, Testing Library                                  |
| Tooling  | ESLint, Prettier, Husky + lint-staged, Yarn 4            |

## Getting Started

### Prerequisites

- **Node.js 22.6 or newer**: the server runs TypeScript directly via `--experimental-strip-types`
- **Yarn 4**: run `corepack enable` once and the version pinned in `package.json` is used automatically
- **MongoDB**: a local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Run locally

1. Clone the repository and install dependencies (this also installs the git hooks):

   ```bash
   git clone https://github.com/Vincenius/workout-lol.git
   cd workout-lol
   yarn install
   ```

2. Create your environment file and fill it in (see [Environment variables](#environment-variables)):

   ```bash
   cp .env.dist .env
   ```

3. Seed the exercises into MongoDB (more options in [docs/MONGODB_SETUP.md](docs/MONGODB_SETUP.md)):

   ```bash
   mongorestore --uri mongodb://localhost:27017/workout-lol \
     --collection exercises \
     server/db/seed/exercises.bson
   ```

4. Start the frontend and API together:

   ```bash
   yarn dev
   ```

5. Open http://localhost:3000. The Express API runs on port 3001, and Vite proxies `/api` to it.

To try the app on your phone, type `qr` and press Enter in the dev terminal for a QR code with your local network URL. Type `keys` to see the other shortcuts.

### Environment variables

| Variable                                     | Required      | Description                                                            |
| -------------------------------------------- | ------------- | ---------------------------------------------------------------------- |
| `MONGODB_URI`                                | Yes           | MongoDB connection string                                              |
| `SESSION_SECRET`                             | In production | Signs session cookies. The server won't start in production without it |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`   | No            | Enables Google sign-in                                                 |
| `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET` | No            | Enables X (Twitter) sign-in. Setup steps are in `.env.dist`            |
| `PORT`                                       | No            | API port (default `3001`; the next free port is used if it's taken)    |

### Run with Docker

Docker Compose starts the app, a MongoDB container, and a one-off job that seeds the exercises.

```bash
cp .env.docker .env          # keep MONGODB_URI as-is to use the bundled MongoDB
docker compose -f docker/docker-compose.yml up -d --build
```

Then open http://localhost:3000 (`docker ps` shows when the containers are up).

### Production build

```bash
yarn build                                    # builds the frontend into dist/
NODE_ENV=production SESSION_SECRET=… yarn start   # API also serves dist/
```

## Scripts

| Script                                       | Description                                                      |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `yarn dev`                                   | Run the Vite dev server and the API together                     |
| `yarn dev:client` / `yarn dev:server`        | Run only the frontend or only the API                            |
| `yarn build`                                 | Build the frontend for production (`dist/`)                      |
| `yarn start`                                 | Start the API server (serves `dist/` when `NODE_ENV=production`) |
| `yarn preview`                               | Preview the production build with Vite                           |
| `yarn test` / `test:watch` / `test:coverage` | Run the Vitest suite                                             |
| `yarn typecheck`                             | Type-check the app, server and tooling                           |
| `yarn lint` / `lint:fix`                     | Lint JS and TS with ESLint                                       |
| `yarn format`                                | Format everything with Prettier                                  |
| `yarn db:scrape`                             | Scrape exercise data into `data.json`                            |
| `yarn db:seed [file]`                        | Load exercises from `data.json` (or `file`) into MongoDB         |

## Project Structure

```
├── index.html              # Vite HTML entry
├── public/                 # Static assets served as-is (icons, equipment images, manifest)
├── src/                    # React frontend
│   ├── app/                # App shell: entry point, routes, global CSS
│   ├── pages/              # Route-level screens (Home, Profile, SignIn, ...)
│   ├── features/           # Domain modules, each with its own components, hooks, constants
│   │   ├── workout/        # Workout builder: equipment, muscles, exercises, calendar, history
│   │   ├── profile/        # Profile form and public profile
│   │   └── auth/           # Sign-in / sign-up validation
│   ├── components/         # Shared components
│   │   ├── ui/             # Design-system primitives (Button, Modal, Text, ...)
│   │   ├── layout/         # Layout, Header, Footer
│   │   └── feedback/       # ErrorBoundary, EmptyState, FullscreenLoader, InfoCard
│   ├── contexts/           # React contexts (Auth, Theme)
│   ├── hooks/              # Shared hooks (useAccount, useLocalStorage, useWindowSize, ...)
│   ├── lib/                # API client and TanStack Query setup
│   ├── constants/          # Static app data (quotes, SEO)
│   ├── types/              # Shared TypeScript types
│   ├── utils/              # Pure helpers (clipboard, random, theme, ...)
│   ├── assets/             # Source assets imported by code
│   └── test/               # Vitest setup
├── server/                 # Express API
│   ├── index.ts            # Server entry: sessions, Passport auth, route wiring
│   ├── auth/               # Password hashing
│   ├── db/                 # MongoDB access layer and exercise seed data (db/seed/)
│   └── routes/             # API route handlers
├── scripts/db/             # Data scripts (scraper, seeder)
├── tooling/vite/           # Custom Vite plugins (dev QR code, keybindings)
├── docker/                 # Dockerfiles, docker-compose, Mongo seed script
└── docs/                   # Extra documentation (MongoDB setup)
```

## Contributing

- Tests sit next to the code they cover (`Foo.tsx` → `Foo.test.tsx`).
- Inside `src/`, import with the `@/` alias (for example `@/features/workout/...`), not long relative paths.
- New UI building blocks go in `src/components/ui/`. Code for a single feature goes in that feature's folder under `src/features/`.
- Each commit runs a pre-commit hook: lint and format the staged files, then type-check, then run the tests. Run `yarn lint && yarn typecheck && yarn test` before pushing to catch problems early.

## Contributors

[![wweb_dev](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/248202602-f81b0cf6-1394-4ab8-8ddf-4352bd8dbe7d.jpg)](https://twitter.com/wweb_dev)
[![BradiceanuM](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/248202501-4d5ae3c3-b83b-4a2c-b7e2-0e38705f5487.jpg)](https://twitter.com/BradiceanuM)
[![ngthuongdoan](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/251365548-f713917f-93f9-416b-af75-24bfed8dd2f5.jpg)](https://github.com/ngthuongdoan)
[![pgossa](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/253865352-2b599778-295d-4703-8a5e-10d14fce042e.png)](https://github.com/pgossa)

## Supporters

| [![medecau](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/252555917-a6ef8d46-c9ec-46c9-9fff-bdbf3653ddaa.png)](https://ko-fi.com/C1C7RPVB) | [![EL](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/252555938-e0cd7e03-27da-4b10-8e68-e1060dd05e02.jpg)](https://ko-fi.com/S6S3169OG) | ![alvaro](https://github.com/Vincenius/workout-lol/assets/43953403/f476691e-3739-4a22-8692-a9b33a92a94a) | [![devjev](https://github-production-user-asset-6210df.s3.amazonaws.com/43953403/252653717-455dc7f8-e5c7-448d-835e-f87c27f0423c.png)](https://github.com/devjev) |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| medecau                                                                                                                                                            | EL                                                                                                                                                             | alvaro                                                                                                   | devjev                                                                                                                                                           |

Become a supporter by donating on Ko-Fi:

[https://ko-fi.com/workout_lol](https://ko-fi.com/workout_lol)

## Public Metrics

💸 [Cost Breakdown](https://docs.google.com/spreadsheets/d/1BeSvsyMg2c1Fz7RAyO2AC3g_12JAGNLaepGFbN_aYOo/edit#gid=0)

📈 [Analytics](https://analytics.vincentwill.com/share/js1wXvxU/Workout.lol)

## License

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
