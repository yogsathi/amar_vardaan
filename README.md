# Amar Vardan Magazine — Full-Stack News & Magazine Portal

A production-ready digital news and editorial magazine platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Redux Toolkit**, **MongoDB / Mongoose**, **JWT + 2FA Authentication**, **Cloudinary Media Management**, and **Technical & Off-Page SEO**.

## Verified Organization Details
- **Brand:** Amar Vardan Magazine
- **Official Email:** `amarvardanmagazine@gmail.com`
- **Official Contact Number:** `0522-3158258`
- **Office Address:** Bahadur House, Gangotri Dham Colony, Neelmatha, Lucknow, Uttar Pradesh, India

---

## 1. Local Development Setup

### Prerequisites
- Node.js 20+ (LTS)
- MongoDB 6+ or MongoDB Atlas

### Installation
```bash
npm install
cp .env.example .env.local
```
Update `.env.local` with your `MONGODB_URI`, strong random `JWT_SECRET` & `JWT_REFRESH_SECRET` (64-byte hex), and optional Cloudinary / SMTP credentials.

### Seed Initial Data (Super Admin, Categories & Demo Articles)
```bash
npm run seed
```
Login to the Admin CMS at `http://localhost:3000/admin/login` using the `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from your `.env.local`.

### Run Development Server
```bash
npm run dev
```

---

## 2. Production Deployment on Linux VPS (Ubuntu/Debian)

### A. Build the Application
```bash
npm ci
npm run build
```

### B. MongoDB Production Hardening
- Bind MongoDB strictly to `127.0.0.1` in `/etc/mongod.conf` (`net.bindIp: 127.0.0.1`).
- Enable `security.authorization: enabled`.
- Create a least-privilege database user for `amar_vardan_magazine` (`readWrite` role only).
- Schedule automated daily backups using `mongodump`:
  ```bash
  0 2 * * * mongodump --uri="mongodb://appuser:STRONG_PASS@127.0.0.1:27017/amar_vardan_magazine" --out=/var/backups/mongodb/$(date +\%F) --gzip
  ```

### C. Process Management with PM2
```bash
npm install -g pm2
mkdir -p logs
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### D. Nginx Reverse Proxy + SSL (Let's Encrypt)
Create `/etc/nginx/sites-available/amarvardan`:
```nginx
server {
    listen 80;
    server_name amarvardan.com www.amarvardan.com;

    client_max_body_size 55M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Enable the site and issue SSL:
```bash
sudo ln -s /etc/nginx/sites-available/amarvardan /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d amarvardan.com -d www.amarvardan.com
```

---

## 3. Technical SEO & Google News Integration
- **XML Sitemap:** `/sitemap.xml`
- **Google News Sitemap:** `/news-sitemap.xml`
- **Robots.txt:** `/robots.txt` (manageable in Admin CMS)
- **RSS 2.0 Feed:** `/rss.xml`
- **Structured Data:** `NewsMediaOrganization`, `WebSite`, `NewsArticle`, `BreadcrumbList`, and `Person` (Author) JSON-LD schemas.
- **Google Search Console & GA4:** Configure `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GSC_VERIFICATION` in `.env` or via Admin Settings.
