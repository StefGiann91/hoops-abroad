# Hoops Abroad

European basketball for American fans. A static site: `index.html` holds the whole page.

## Deploy on Render
1. In Render, choose **New > Blueprint** and pick this repository. Render reads `render.yaml` and creates a free static site.
2. Each push to `main` redeploys the site.
3. Connect **hoopsabroad.com** (registered at GoDaddy):
   - In Render, open the site, go to **Settings > Custom Domains**, and add both `hoopsabroad.com` and `www.hoopsabroad.com`.
   - In GoDaddy, open **My Products > hoopsabroad.com > DNS** and add the records Render shows you. Usually that's:
     - an **A** record, name `@`, pointing to the IP address Render gives you
     - a **CNAME** record, name `www`, pointing to `hoops-abroad.onrender.com` (use the exact address Render shows)
   - Delete any existing GoDaddy "parked" A record for `@` and any existing `www` CNAME first, or they'll conflict.
   - Back in Render, click **Verify**. HTTPS is set up automatically once DNS updates, which can take from a few minutes to a few hours.
