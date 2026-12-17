# Hosting AuraScent AI on Hostinger

AuraScent AI is a full-stack Node.js + Express + Vite React application (`type: "module"`). Because it includes server-side Gemini API endpoints (`/api/recommend`, `/api/analyze-perfume`, `/api/export-project-json`), deploy it using **Hostinger Node.js Web App Hosting** or a **Hostinger VPS** (not static HTML-only shared hosting).

---

## Option A: Hostinger Node.js Web App (hPanel)

1. **Select Node.js Version:** Choose **Node.js 20.x** or **22.x** in Hostinger hPanel (`engines.node >= 20.0.0`).
2. **Upload or Connect Git Repository:** Upload the project files (excluding `node_modules/` and `dist/`) or connect your GitHub repo.
3. **Environment Variables (hPanel → Environment Variables):**
   - `GEMINI_API_KEY` = your Gemini API key
   - `NODE_ENV` = `production`
   - `PORT` = leave default or set the port assigned by Hostinger
4. **Build & Start Settings:**
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build` *(builds frontend into `dist/` and compiles `server.ts` into `server.js`)*
   - **Start Command / Entry File:** `npm start` (or `server.js`)
5. **Verify:** Visit `https://your-domain.com/api/health` — it should return `{"status":"ok","service":"AuraScent AI"}`.

---

## Option B: Hostinger VPS (Ubuntu + PM2 + Nginx)

1. **Install dependencies and build:**
   ```bash
   npm install
   npm run build
   ```
2. **Create `.env` in the project root:**
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   PORT=3000
   NODE_ENV=production
   ```
3. **Start with PM2:**
   ```bash
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
4. **Nginx Reverse Proxy (forward domain traffic to port `3000`):**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;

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
