# BIMyug

Website, admin panel and student panel for the BIMyug institute, in one Next.js app (frontend and backend run together on one port) with a MySQL database.

- `/` public website
- `/admin` admin and staff panel
- `/student` student panel
- `/login` shared login

## Run locally

Requires Node 20.9+ and MySQL 8.

```bash
cp .env.example .env        # then edit DATABASE_URL and SESSION_SECRET
npm install
npm run db:push             # creates the tables
npm run db:seed             # sample courses + the first admin account
npm run dev
```

The seed creates `admin@bimyug.com`. Its password comes from `SEED_ADMIN_PASSWORD`; if that is not set it falls back to a default written in `prisma/seed.ts`, so always set it for any database other people can reach.

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | MySQL connection string, e.g. `mysql://user:password@host:3306/bimyug_web` |
| `SESSION_SECRET` | Random text of 32 or more characters used to sign login sessions |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Optional, used only by `npm run db:seed` |

## Deploy on Render

1. Create a MySQL database with any provider (Render does not offer MySQL) and copy its connection URL.
2. From your own computer, point at that database once to create the tables and the admin account:
   ```bash
   DATABASE_URL="mysql://..." SEED_ADMIN_PASSWORD="a-strong-password" npm run db:push
   DATABASE_URL="mysql://..." SEED_ADMIN_PASSWORD="a-strong-password" npm run db:seed
   ```
3. In Render choose **New > Blueprint**, pick this repository, and enter `DATABASE_URL` when asked. `render.yaml` sets the build and start commands and generates `SESSION_SECRET`.

Uploaded study files are saved in `storage/uploads` on the server's disk. Render's free plan clears that disk on every restart or redeploy, so attach a persistent disk mounted at `storage` (paid) before relying on uploads.

### Keeping the free service awake

Render's free plan puts a service to sleep after about 15 minutes without requests. Two things prevent that:

- `src/instrumentation.ts` makes the running server request its own `/api/health` every 10 minutes. On Render this needs no setup (it uses `RENDER_EXTERNAL_URL`); elsewhere set `KEEP_ALIVE_URL`. Set `KEEP_ALIVE=off` to disable it.
- `.github/workflows/keep-alive.yml` pings the same URL from GitHub every 10 minutes and wakes the service if it did sleep. Set the repository variable `APP_URL` to the site address to enable it.

After changing `prisma/schema.prisma`, run `npm run db:push` against the database again.
