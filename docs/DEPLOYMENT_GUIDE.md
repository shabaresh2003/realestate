# Domain, hosting, deployment and maintenance guide

Prices below are rough 2026 figures for planning. Check the provider's current price before you buy.

---

## 1. Buy the domain (10 minutes)

**Where:** GoDaddy, BigRock, Namecheap, Hostinger or Cloudflare Registrar. Cloudflare charges registry cost with no markup, which is the cheapest to renew.

**Which name:**
- Prefer `.com` (about ₹900 to ₹1,300 a year) or `.in` (about ₹600 to ₹900 a year; renewals can cost more).
- Short, easy to say on a phone call, no hyphens, no numbers. Check the name is free on Instagram and Facebook too.
- Buy it in the **client's name and email**, not yours. Ownership problems are the most common agency headache. Keep yourself as a delegate or technical contact.
- Turn on **auto-renew** and **registrar lock**. Use a client email that will exist for years.

Skip the "free" add-ons (email, SSL, site builders). You do not need them.

---

## 2. Choose hosting

This app runs on one small Linux server (VPS). A shared "cPanel" host will not work because the app needs Node.js.

| Option | Approx. cost | Notes |
|---|---|---|
| DigitalOcean (Bangalore) | ₹1,000 to ₹1,500 / month for 2 GB | Easy panel, good docs, India region |
| Vultr (Mumbai or Bangalore) | ₹800 to ₹1,200 / month | Cheaper, similar quality |
| AWS Lightsail (Mumbai) | ₹900 to ₹1,500 / month | Good if the client already uses AWS |
| Hostinger VPS (India) | ₹500 to ₹900 / month | Cheapest, fine for this traffic |

**Specs to pick:** 2 GB RAM, 1 to 2 vCPU, 40 GB SSD, Ubuntu 24.04 LTS, **India region** (faster for Telangana visitors and better for SEO). Turn on the provider's weekly **snapshot** option (about 20% extra) as a second safety net.

---

## 3. Point the domain at the server

1. Copy the server's public IP address from the provider's panel.
2. In the domain's DNS settings add:
   - `A` record, name `@`, value `<server IP>`
   - `A` record, name `www`, value `<server IP>`
3. Wait 5 to 30 minutes. Check with `ping yourdomain.com`.

(If you use Cloudflare DNS, set the records to "DNS only" at first so the HTTPS certificate can be issued.)

---

## 4. Prepare the server (20 minutes, once)

Connect from your computer: `ssh root@<server IP>`

```bash
# 1. Create a non-root user
adduser deploy && usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy      # copy your SSH key

# 2. Updates and automatic security patches
apt update && apt -y upgrade
apt -y install unattended-upgrades ufw fail2ban git
dpkg-reconfigure -plow unattended-upgrades

# 3. Firewall: only SSH, HTTP, HTTPS
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# 4. Install Docker
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy

# 5. Add a small swap file (protects a 2 GB server during image processing)
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

Then log out and log back in as `deploy`: `ssh deploy@<server IP>`.
Optional but recommended: disable password SSH login (`PasswordAuthentication no` in `/etc/ssh/sshd_config`, then `systemctl restart ssh`).

---

## 5. Deploy the application

Put the project in a **private** GitHub or GitLab repository (never commit `.env`). On the server:

```bash
git clone https://github.com/<you>/infinityprop.git
cd infinityprop
cp .env.example .env
nano .env
```

Fill in `.env`:
- `SITE_URL=https://yourdomain.com` (use the exact address, decide now between `www` and non-`www`; the Caddyfile redirects `www` to non-`www`)
- `DOMAIN=yourdomain.com`
- `SESSION_SECRET=` paste the output of `openssl rand -hex 32`
- `ADMIN_EMAIL=` and `ADMIN_PASSWORD=` (a strong password, 14+ characters)
- SMTP settings for lead emails (section 6)

Start it:

```bash
mkdir -p data && sudo chown -R 1000:1000 data
docker compose up -d --build
docker compose logs -f app        # Ctrl+C to leave; look for "InfinityProp running"
```

Within a minute Caddy fetches the HTTPS certificate. Open `https://yourdomain.com` and `https://yourdomain.com/admin`.

**Checklist right after launch**
1. Log in at `/admin` and change the admin password (My account).
2. Settings: business name, phone, WhatsApp number (digits with 91, no `+`), email, address, office coordinates, RERA number, social links.
3. Team: add agents with their own logins.
4. Add real properties. Delete any demo data if you ran `seed:demo` (do not run it in production).
5. Edit the About text, and have a lawyer review the Privacy Policy and Terms templates in `views/legal.ejs`.
6. Submit a test enquiry and a chatbot enquiry. Confirm they appear under Leads and that the alert email arrives.

---

## 6. Email alerts for new leads

Use a transactional email service. Free options are fine at this volume: **Brevo** (300 emails/day free), **Zoho ZeptoMail**, or **Google Workspace** with an app password.

1. Create the account, verify the sending domain, and add the **SPF** and **DKIM** DNS records the service shows you. Without these, emails land in spam.
2. Copy the SMTP host, port, username and password into `.env`, and set `MAIL_FROM="InfinityProp <no-reply@yourdomain.com>"`.
3. `docker compose up -d` to apply.
4. In Admin → Settings set "Send new-lead alerts to" the sales team's email.

Also buy business email (Zoho Mail Lite or Google Workspace, about ₹100 to ₹210 per user per month) so the address on the site looks professional.

---

## 7. Google setup (SEO and tracking)

1. **Google Search Console**: add the domain, copy the HTML-tag verification *code* into Admin → Settings → "Search Console verification code", verify, then submit `https://yourdomain.com/sitemap.xml`.
2. **Google Analytics 4**: create a property, copy the `G-XXXXXXXXXX` ID into Settings. The site already sends `generate_lead` events for enquiry forms and the chatbot, and `call_click` / `whatsapp_click`. In GA4 mark `generate_lead` as a **key event** (conversion).
3. **Google Business Profile**: create it for the office with the same name, address and phone as the site. This is the biggest local-SEO win for "plots in Hanamkonda" style searches.
4. Publish 2 to 4 blog posts a month (area guides, approvals, price trends). Link them to the city pages.
5. Give every property a clear title, a real description, 6+ photos and map coordinates. Mark sold properties as Sold instead of deleting them.

---

## 8. Backups (do not skip)

What must be saved: the `data/` folder (database + photos).

- **Automatic:** the app writes a consistent database backup daily into `data/backups` and keeps the latest 14.
- **Off-server copy (required):** a backup on the same server is lost if the server is lost.
  ```bash
  curl https://rclone.org/install.sh | sudo bash
  rclone config                    # create a remote named "backup" (Google Drive or Backblaze B2)
  crontab -e                       # add:
  30 2 * * * /home/deploy/infinityprop/scripts/backup-offsite.sh >> /home/deploy/backup.log 2>&1
  ```
- Turn on the provider's weekly server snapshot too.
- **Test a restore once** (on a spare server or locally): copy a `.db` file from backups to `data/infinityprop.db`, copy the `uploads` folder, start the app.

**Restore on a new server:** repeat sections 4 and 5, stop the app (`docker compose down`), copy your backed-up `data/` folder into place, run `sudo chown -R 1000:1000 data`, then `docker compose up -d`.

---

## 9. Updating the site

When you change the code:

```bash
cd ~/infinityprop
git pull
docker compose up -d --build
docker compose logs --tail 50 app
```
Downtime is a few seconds. Content changes (properties, photos, blog, settings) never need a deploy, the client does them in the admin portal.

---

## 10. Monitoring and routine maintenance

**Set up once**
- **UptimeRobot** (free): monitor `https://yourdomain.com/healthz` every 5 minutes, alert by email and WhatsApp/SMS.
- Domain and server renewal reminders in the client's and your calendar, 30 days ahead.

**Weekly (10 minutes)**
- Open the dashboard. Are leads arriving? Any new lead older than a day still marked "New"?
- `docker compose ps` shows both containers `Up`.
- `df -h` has more than 30% free disk.

**Monthly (30 minutes)**
- `sudo apt update && sudo apt -y upgrade` and reboot if asked (`sudo reboot`; the app restarts by itself).
- `docker compose pull caddy && docker compose up -d` for proxy updates; rebuild the app to pick up a new Node base image: `docker compose build --pull && docker compose up -d`.
- `npm audit --omit=dev` in the project and update packages if a serious issue is reported.
- Check Search Console for crawl errors, and Analytics for traffic and lead conversion.
- Verify the off-site backup has recent files.

**Yearly**
- Renew the domain and review hosting size. Rotate the admin passwords. Review Privacy Policy and Terms.

**If the site is down**
1. `ssh deploy@server`, then `docker compose ps` and `docker compose logs --tail 100 app`.
2. `docker compose restart app` fixes most issues.
3. Disk full? `docker system prune -f` and delete old files in `data/backups`.
4. HTTPS error? `docker compose logs caddy`, and confirm DNS still points at the server.

---

## 11. Scaling later
- Traffic grows: upgrade the VPS plan (4 GB RAM) and put Cloudflare (free) in front for CDN and caching; the site already sends long cache headers for photos and CSS.
- Many editors or 10,000+ listings: move SQLite to PostgreSQL. The data layer is isolated in `src/` so this is a contained change.
- Telugu pages, saved properties and user accounts, an AI chatbot, or a CRM or WhatsApp Business API link can be added as phase 2 (see the quotation).
