# Myprecious

![Logo MyPrecious](https://myprecious.audreyloiseau.fr/images/logo.svg)

> My Precious is a personnal movies library project - this repo is the front application used with [MyPrecious API](https://github.com/aloiseau17/myprecious-back) developped with NuxtJS

## Features

- connection process (login, reset password, and authentication token management)
- MyPrecious API calls (store/edit/find movies)
- [The Movie Database API](https://developers.themoviedb.org/3) calls to get movies informations
- add custom movie poster

## Getting Started

### Run locally

Requirements: Node.js 24 and npm.

Create `.env.dev` from `.env-sample` and fill in the API and TMDB settings. Do not commit the file or real credentials.

```bash
cp .env-sample .env.dev
npm ci
npm run dev
```

The app is available at [http://localhost:3000](http://localhost:3000). The API configured in `.env.dev` must also be running and reachable.

### Run with Docker

The [Dockerfile](./Dockerfile) and [docker-compose.yml](./docker-compose.yml) run the app in development mode. Docker Compose mounts the source directory, so source changes are reflected in the running app.

```bash
cp .env-sample .env.dev
# Edit .env.dev with your API and TMDB settings
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). Stop the app with `Ctrl+C`; run `docker compose down` to remove the stopped container. If you have the older Compose command, use `docker-compose` in place of `docker compose`.

### Build and deploy

For a Node.js host, provide the production API and TMDB settings through `.env.dev` before building, or through the host's environment variables. Nuxt loads `.env.dev` for local builds. Keep real credentials out of source control. Then run the production server:

```bash
npm ci
npm run build
npm run start
```

The server listens on port 3000. Alternatively, generate static files with:

```bash
npm run generate
```

Publish the generated `.output/public/` directory to a static web host. The Docker Compose setup above is for development, not production deployment.

### Netlify deployment

The GitHub repository is connected to Netlify, which deploys the site when changes are pushed to the `master` branch. Configure the Netlify site to use:

- **Production build command:** `npm run build:netlify`
- **Preview and non-production build command:** `npm run build`
- **Publish directory:** `dist`
- **Production branch:** `master`
- **Node.js version:** 24

Set the application's production configuration as environment variables in the Netlify site's build settings. The frontend settings are read during the build and embedded in the generated client application, so changing them requires a new deploy. Set `SENTRY_AUTH_TOKEN` only in Netlify's production deploy context; do not make it available to preview builds:

| Variable                 | Purpose                                                                    |
| ------------------------ | -------------------------------------------------------------------------- |
| `APP_URL`                | Public URL of the frontend                                                 |
| `APP_LANG`               | Application language                                                       |
| `API_URL`                | URL of the deployed MyPrecious API                                         |
| `POSTER_STORAGE_URL`     | URL of the API's poster storage                                            |
| `TMDB_URL`               | The Movie Database API URL                                                 |
| `TMDB_KEY`               | The Movie Database API key                                                 |
| `TMDB_IMAGE_PATH`        | The Movie Database image base URL                                          |
| `NUXT_PUBLIC_SENTRY_DSN` | Sentry project DSN (optional)                                              |
| `SENTRY_ORG`             | Sentry organization slug (optional)                                        |
| `SENTRY_AUTH_TOKEN`      | Sentry source-map upload token (required for `build:netlify`; keep secret) |

Use the production URLs and credentials for these values, not the example values in `.env-sample`. Do not commit deployment secrets to the repository.

### Sentry monitoring

The Nuxt Sentry module is configured in `nuxt.config.ts`, with separate client and server initialization in `sentry.client.config.ts` and `sentry.server.config.ts`. It captures errors and traces on both sides. The client also enables Session Replay, sampled for 10% of sessions and for all sessions with an error.

Configure the DSN in `.env.dev` for local runtime monitoring and in the build/deployment environment for production. The source-map upload token belongs in Netlify's production environment or another protected deployment secret store, not in `.env.dev`:

- `NUXT_PUBLIC_SENTRY_DSN`: the Sentry project's DSN. This is public client configuration, not an authentication token.
- `SENTRY_ORG`: the Sentry organization slug. The project slug is `myprecious-front`.
- `SENTRY_AUTH_TOKEN`: a secret used only by the explicit production upload build; never commit it.

Client source maps are generated as hidden maps. `npm run build` never uploads source maps or creates a Sentry release, even if a token is present. `npm run build:netlify` explicitly enables Sentry uploads and fails if `SENTRY_AUTH_TOKEN` is missing; the Sentry build plugins upload client and server source maps. The release is identified by the current Git commit SHA, allowing Sentry to match errors to the build's source maps. Use the regular build command for local checks and preview builds.

## Framework documentation

For details on how the framework works, see the [Nuxt documentation](https://nuxt.com/docs).

## Todo list

- allow movie deletion
- add vuelidate support
- setup tests

## Special thanks

Special thanks to [Christel Droit](https://christeldroit.fr/web-design/my-precious/) for her advices and her contribution to MyPrecious. We worked together on the UX and she designs the logo and application interface.
