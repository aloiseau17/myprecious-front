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

For a Node.js host, put the production API and TMDB settings in `.env.dev` before building; Nuxt currently loads its settings from that file. Keep real credentials out of source control. Then run the production server:

```bash
npm ci
npm run build
npm run start
```

The server listens on port 3000. Alternatively, generate static files with:

```bash
npm run generate
```

Publish the generated `.output/public/` directory to a static web host. The repository does not include configuration for a particular hosting provider. The Docker Compose setup above is for development, not production deployment.

## Framework documentation

For details on how the framework works, see the [Nuxt documentation](https://nuxt.com/docs).

## Todo list

- allow movie deletion
- add vuelidate support
- setup tests

## Special thanks

Special thanks to [Christel Droit](https://christeldroit.fr/web-design/my-precious/) for her advices and her contribution to MyPrecious. We worked together on the UX and she designs the logo and application interface.
