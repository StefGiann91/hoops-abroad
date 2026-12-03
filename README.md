# Hoops Abroad

European basketball for American fans, at hoopsabroad.com.

Built with **Next.js** (React) and **TypeScript**. Pages:

| Page | What it does |
| --- | --- |
| `/` | Home: arena illustration, tonight's games, ways in |
| `/scores` | Scoreboard by date, live games refresh every 30 s, quarter-by-quarter scores |
| `/standings` | League table with playoff and play-in zones |
| `/clubs` and `/clubs/[slug]` | 20 clubs, filter and search, a page per club with history, rivals and trophies |
| `/history` | Trophy cabinet, titles by year, champions since 2000 |
| `/start-here`, `/watch`, `/rules`, `/pipeline`, `/about` | Guides for new fans |

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Scores and standings data

The site ships with **sample data** (clearly labelled on the page) so it works before a feed is connected.
For real scores it uses [API-Basketball](https://api-sports.io/documentation/basketball/v1) (api-sports.io):

1. Create an account at api-sports.io and copy your API key.
2. In Render, open the service, go to **Environment**, set `APISPORTS_KEY` to the key and `DATA_PROVIDER` to `apisports`, and save. Render redeploys.

The key stays on the server; visitors never see it. Responses are cached (30 s for games, 15 min for standings) to stay within the plan's daily request limit.

Club data, history and trophies live in `lib/clubs.ts`. Club badges are our own drawings in club colours, not official crests.

## Deploy on Render

1. In Render, choose **New > Blueprint** and pick this repository. Render reads `render.yaml` and creates a Node web service.
2. Each push to `main` redeploys the site.
3. Connect **hoopsabroad.com** (registered at GoDaddy):
   - In Render, open the service, go to **Settings > Custom Domains**, and add `hoopsabroad.com` and `www.hoopsabroad.com`.
   - In GoDaddy, open **My Products > hoopsabroad.com > DNS** and add the records Render shows you: an **A** record for `@` and a **CNAME** record for `www`.
   - Delete GoDaddy's default "parked" A record for `@` first, or it will conflict.
   - Back in Render, click **Verify**. HTTPS is set up automatically once DNS updates.

The free Render plan sleeps after 15 minutes without visitors, so the first visit after a quiet spell takes up to a minute. The Starter plan keeps it awake.
