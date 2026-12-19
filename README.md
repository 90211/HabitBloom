# HabitBloom

Build a routine, check in and grow a garden. Each account starts empty. No demo records, remote artwork or paid APIs are required.

## Run on Windows with Docker Desktop

Extract the ZIP. Start Docker Desktop in Linux container mode and double-click **Start-HabitBloom.cmd** inside the habitbloom folder. The first build downloads dependencies. The launcher creates a random local database password in .env if the file is absent. Keep it private. Open http://localhost:3000 and choose **Get started**. If the database is still starting, refresh after a few seconds.

The included Compose setup binds only to your computer. Run these commands from the folder containing compose.yaml.

- View logs with `docker compose logs -f web`.
- Stop with `docker compose down`. Your database stays in a named volume.
- Start again with `docker compose up -d`.
- After a code or email configuration change use `docker compose up -d --build`.

Keep the same DB_PASSWORD between restarts. If you created .env manually, add a random alphanumeric DB_PASSWORD before using Compose. Compose uses its own database. The native setup below connects to a PostgreSQL database you provide.

## Run with Node and PostgreSQL

Use Node 24, npm and an empty PostgreSQL database. Start in the extracted habitbloom folder, beside package.json. In PowerShell, for a fresh installation only, run `Copy-Item .env.example .env`. Set DATABASE_URL to your own PostgreSQL connection string. URL-encode special characters in the password. Use an isolated database for this project.

```powershell
npm ci
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Visit http://localhost:3000 using that exact host. Production commands are `npm run build` and `npm start`. For future schema changes in a development database, run `npx prisma migrate dev --name describe_change` and commit the resulting SQL. Never reset a database containing user records.

## Environment

| Name | Purpose |
| --- | --- |
| DATABASE_URL | Server-only PostgreSQL URL. Compose creates this value internally. |
| APP_URL | Exact web origin including scheme and port, without a trailing slash. Use HTTPS outside local development. |
| SMTP_HOST, SMTP_PORT | Outgoing email server for password resets. Port 587 requires STARTTLS. Port 465 uses implicit TLS. |
| SMTP_USER, SMTP_PASS | SMTP account credentials for an authenticated server. |
| MAIL_FROM | Authorized sender address. |
| DB_PASSWORD | Local Compose database password only. |

To enable reset emails, set the SMTP variables and MAIL_FROM in .env or your host's secret settings and restart. With no mail server the reset form reports that email needs configuration. Links expire after 30 minutes and a successful reset invalidates all previous sessions. No reset secrets are printed to the console.

## Using the garden

- Create a habit and select the weekdays when it is due. Weekly starts with Monday selected. Change it to your preferred day or choose several. The daily goal is self-reported in one check-in. Edit a habit to pause or resume it. Schedule changes apply from the local day of the edit. Past schedules stay in history.
- Every scheduled check-in gives 10 XP and two drops. Check in on at least one habit per scheduled day to build a streak. Days without scheduled habits are neutral. The current day remains open. Deleting a habit removes its plant and future schedule while retaining historical activity.
- Growth uses check-ins plus half a point per watering, with boosts capped at half the number of check-ins. Thresholds are 0, 1, 3, 6, 10 and 15. Watering costs one drop per plant per day. Undo reverses today's reward and, if needed, rolls back recent watering to keep the balance nonnegative. The history shows standing transactions.
- The landscape highlights the first three plants. All active plants have individual cards. The bee, sunflower, cherry tree and alternate skies unlock through check-ins. Unlocks reflect current totals.
- Streak milestones give 25 XP. Each completed weekly challenge gives 50 XP. Weeks start Monday. Two challenges appear automatically and up to three personal challenges can be added per week. Earlier check-ins from that week count. Each 100 XP raises the level.
- Consistency divides completed check-ins by scheduled ones through today. Future schedules appear on the chart and calendar. The heatmap links to daily details.
- Notifications are in-app. The timer uses a deadline and stores temporary running or paused state on the current browser. Completed sessions sync to PostgreSQL when the app is open. A browser closed at expiry records the session on the next visit. Durations are configurable in settings. The timer is self-reported and earns no rewards.

## Project layout and checks

Next.js App Router handles page access in app/[[...path]]/page.tsx. The client interface is in app/client.tsx with Tailwind and app/style.css. Original inline botanical artwork lives in app/art.tsx. The API in app/api/route.ts validates input with Zod and checks sessions and ownership. lib/server.ts builds personal snapshots and updates rewards. lib/growth.ts contains the date and growth rules. Prisma models and the initial PostgreSQL migration live under prisma/.

```powershell
npm run check
npm run lint
npm test
```

The default tests cover streaks, schedules, time boundaries and plant growth. To run integration tests against a running **disposable test instance**, open a second PowerShell in the same folder. These tests create users and data.

```powershell
$env:TEST_DB="yes"
$env:TEST_URL="http://localhost:3000"
npm test
```

## Publish from GitHub

Create an empty GitHub repository. From the extracted folder, run the following with your own repository address. Check the staged files before committing. Never commit .env or database exports.

```powershell
git init
git add .
git status
git commit -m "Build HabitBloom"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/habitbloom.git
git push -u origin main
```

GitHub hosts the source. The app needs a Node server and PostgreSQL. Import the repository into a Next.js host or run the Dockerfile on a container host. Set DATABASE_URL, APP_URL and the mail secrets there. Run `npx prisma migrate deploy` against the target database in a release job before starting the app. The Dockerfile runs this at startup. For a Node host use `npm ci`, `npm run build` and `npm start`. Provide the database URL at runtime, use a pooled connection for serverless hosting and a direct URL in the migration job if your provider requires it. Set APP_URL to your final HTTPS origin and redeploy. Check registration, logout, password recovery and habit persistence on that address.

Before opening registration widely, set up backups, monitor failures, review authentication limits and configure request throttling at the host. The current app reads the account history together and is intended for personal portfolios and small groups. Paginate long histories before scaling.
