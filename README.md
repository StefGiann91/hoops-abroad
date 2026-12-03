# Hoops Abroad

European basketball for American fans, at hoopsabroad.com.

Built with **Next.js** (React) and **TypeScript**, with a **Postgres** database on Render.

## What's in it

**For visitors:** weekly updates (write-ups with photos and files), results by round, standings worked out from the results,
every club with its crest, roster, history, trophies and a location map, a trophy cabinet, and guides for new fans.
Visitors can create a free account and join the weekly email.

**For the team (admins):** an admin area at `/admin` to
- write weekly updates and attach images, PDFs, Word, Excel, PowerPoint, CSV or text files (10 MB each),
- enter results by pasting lines like `Real Madrid, Barcelona, 88, 81`,
- sync clubs, crests, rosters and games from EuroLeague's public data, or edit a club and upload its logo by hand,
- see subscribers and download them as a CSV for any email service.

Admins are the emails listed in `ADMIN_EMAILS`. They sign up on the site like anyone else and get admin access automatically.

## Deploy on Render

1. In Render, delete the old **hoops-abroad** Static Site if it exists.
2. Choose **New > Blueprint**, pick this repository and click **Apply**. Render creates the web service and the Postgres database from `render.yaml`.
3. When asked, set `ADMIN_EMAILS` to your team's emails, separated by commas.
4. Open the site, sign up with one of those emails, go to **Admin > Clubs & sync** and press **Sync now**.

Plans in `render.yaml`: the web service on **Starter** (always on) and the database on **Basic 256 MB**, together about $13 a month.
Render's free database is deleted after 30 days, so don't use it for real content.

### Connect hoopsabroad.com (GoDaddy)

- In Render, open the web service, go to **Settings > Custom Domains**, and add `hoopsabroad.com` and `www.hoopsabroad.com`.
- In GoDaddy, open **My Products > hoopsabroad.com > DNS**, delete the default "parked" A record for `@`, and add the records Render shows: an **A** record for `@` and a **CNAME** for `www`.
- Back in Render, click **Verify**. HTTPS is set up automatically.

## Run it on your computer

```bash
npm install
```

```bash
cp .env.example .env.local
```

Edit `.env.local` to point at a Postgres database, then:

```bash
npm run dev
```

## Where things live

| Path | What |
| --- | --- |
| `app/` | Pages. `app/admin/` is the admin area, `app/actions.ts` handles accounts and the newsletter |
| `lib/clubs.ts` | Our own club histories, trophies, rivals and map locations |
| `lib/euroleague.ts` | The EuroLeague sync |
| `lib/db.ts` | Database connection and tables (created automatically on first use) |
| `public/img/` | Site imagery, generated with Higgsfield |

Club names and crests belong to their clubs. Check the EuroLeague's terms before relying on its data feed for a commercial site.
