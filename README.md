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

A free and open-source web application to create personalized workout routines based on your available equipment and target muscle groups. Built with a modern React + Vite frontend and Express backend.

## Features

- **Equipment-Based Filtering**: Select from 8 equipment types (Bodyweight, Dumbbell, Barbell, Kettlebell, Band, Plate, Pull-up bar, Bench)
- **Muscle Group Targeting**: Target 15+ muscle groups including Chest, Back, Arms, Shoulders, Core, and Legs
- **Guided Workout Creation**: Step-by-step stepper interface to create customized workouts
- **Exercise Library**: Comprehensive exercise database with difficulty levels (Beginner, Intermediate, Advanced)
- **Workout Tracking**: Calendar view to track completed workouts and progress
- **User Accounts**: Sign up with email/password or social auth (Google, Twitter)
- **Public Profiles**: Share your workout history via shareable profile links
- **Dark/Light Mode**: Toggle between color schemes
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, TanStack Query, TypeScript
- **Backend**: Express.js, Node.js
- **Database**: MongoDB
- **Authentication**: Passport.js (Local, Google OAuth, Twitter OAuth)
- **Testing**: Vitest, Testing Library

## Link

You can self-host the project or use the web app at [workout.lol](https://workout.lol).

## Steps to run it locally

1. Clone the repository to your local machine:

   ```bash
   git clone https://github.com/Vincenius/workout-lol.git
   ```

2. Navigate to the app directory:

   ```bash
   cd workout-lol
   ```

3. Install the necessary dependencies:

   ```bash
   yarn
   ```

4. Set up MongoDB (see [docs/MONGODB_SETUP.md](docs/MONGODB_SETUP.md) for detailed instructions):
   - Install MongoDB locally or use MongoDB Atlas
   - Seed the exercises: `mongorestore --uri mongodb://localhost:27017/workout-lol --collection exercises server/db/seed/exercises.bson`

5. Copy `.env.dist` to `.env` and configure the environment variables:

   ```bash
   cp .env.dist .env
   ```

   Required variables:
   - `MONGODB_URI` - MongoDB connection string
   - `SESSION_SECRET` - Secret for signing session cookies
   - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET` for social auth

6. Start the development server (runs both Vite frontend and Express backend):

   ```bash
   npm run dev
   ```

7. Open your browser to http://localhost:3000 (Vite dev server; the API runs on :3001 and is proxied under `/api`)

### Additional Scripts

| Script                                          | Description                                      |
| ----------------------------------------------- | ------------------------------------------------ |
| `npm run build`                                 | Build the frontend for production (`dist/`)      |
| `npm run start`                                 | Start the production API server                  |
| `npm run test` / `test:watch` / `test:coverage` | Run the Vitest suite                             |
| `npm run typecheck`                             | Type-check with `tsc`                            |
| `npm run lint` / `lint:fix`                     | Lint JS/TS with ESLint                           |
| `npm run format`                                | Format everything with Prettier                  |
| `npm run db:scrape`                             | Scrape exercise data into `data.json`            |
| `npm run db:seed`                               | Seed the `exercises` collection from `data.json` |

## Project Structure

```
├── index.html              # Vite HTML entry
├── public/                 # Static assets served as-is (icons, equipment images, manifest)
├── src/                    # React frontend
│   ├── app/                # App shell: entry point (main.jsx), routes (App.jsx), global CSS
│   ├── pages/              # Route-level screens (Home, Profile, SignIn, ...)
│   ├── features/           # Domain modules — each owns its components, hooks, constants, validation
│   │   ├── workout/        # Workout builder: equipment, muscles, exercises, calendar, history table
│   │   ├── profile/        # Profile form, public profile, useGetUserBySlug
│   │   └── auth/           # Sign-in / sign-up validation
│   ├── components/         # Shared, feature-agnostic components
│   │   ├── ui/             # Design-system primitives (Button, Modal, Text, ...)
│   │   ├── layout/         # Layout, Header, Footer
│   │   └── feedback/       # ErrorBoundary, EmptyState, FullscreenLoader, InfoCard
│   ├── contexts/           # React contexts (Auth, Theme)
│   ├── hooks/              # Shared hooks (useAccount, useDisclosure, useWindowSize)
│   ├── lib/                # API client and TanStack Query setup
│   ├── constants/          # Static app data (quotes, SEO)
│   ├── types/              # Shared TypeScript types and ambient declarations
│   ├── utils/              # Pure helpers (clipboard, random, theme, ...)
│   ├── assets/             # Source assets imported by code
│   └── test/               # Vitest setup
├── server/                 # Express API
│   ├── index.ts            # Server entry, auth (Passport) and route wiring
│   ├── db/                 # MongoDB access layer
│   └── routes/             # API route handlers (+ colocated tests)
├── scripts/db/             # One-off data scripts (scraper, seeder)
├── tooling/vite/           # Custom Vite plugins (dev QR code, keybindings)
├── docker/                 # Dockerfiles and docker-compose
└── docs/                   # Additional documentation
```

Conventions: tests live next to the file they test (`Foo.test.tsx`), and imports inside `src/` use the `@/` alias (`@/features/workout/...`).

## Steps to run it with Docker

1. Clone the repository to your local machine:

   ```bash
   git clone https://github.com/Vincenius/workout-lol.git
   ```

2. Copy `.env.docker` to `.env` and configure (do not modify `MONGODB_URI` if using the MongoDB container):

   ```bash
   cp .env.docker .env
   ```

3. Run the Docker Compose file:

   ```bash
   docker compose -f docker/docker-compose.yml up -d --build
   ```

4. Wait for the applications to start (`docker ps` to check status)

5. Open your browser to http://localhost:3000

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
