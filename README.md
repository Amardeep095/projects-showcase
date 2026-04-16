# folio. — MERN Portfolio Showcase

Premium personal website gallery — React + Vite frontend, Node.js + Express backend, MongoDB Atlas.

---

## 📁 Structure

```
folio/
├── backend/          ← Express API (deploy to Render)
├── frontend/         ← React + Vite (deploy to Vercel)
├── render.yaml       ← Render one-click config
└── README.md
```

---

## ⚡ Local Development

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # fill in all values
npm run dev               # → http://localhost:5000
```

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
# No .env needed locally — Vite proxy handles /api automatically
npm run dev               # → http://localhost:5173
```

### 3. Seed demo data (optional)
```bash
cd backend
npm run seed
```

---

## 🔑 Backend .env values

```
PORT=5000
MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/folio?retryWrites=true&w=majority
ADMIN_PASSWORD=pick_a_strong_password
CLOUDINARY_CLOUD_NAME=xxxx
CLOUDINARY_API_KEY=xxxx
CLOUDINARY_API_SECRET=xxxx
OPENAI_API_KEY=sk-xxxx
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

---

## 🚀 Deploy Backend → Render

1. Push repo to GitHub
2. Render → New Web Service → connect repo
3. Root Directory: `backend`
4. Build Command: `npm install`
5. Start Command: `node server.js`
6. Add env vars (see above, change CLIENT_URL and NODE_ENV for prod)
7. Deploy → note URL: `https://folio-backend-xxxx.onrender.com`

## 🚀 Deploy Frontend → Vercel

1. Vercel → New Project → connect same repo
2. Root Directory: `frontend`
3. Add env var: `VITE_API_URL=https://folio-backend-xxxx.onrender.com/api`
4. Deploy → note URL: `https://your-app.vercel.app`

### Final step — update Render CLIENT_URL:
Go to Render → Environment → set `CLIENT_URL=https://your-app.vercel.app` → redeploy

---

## 🧯 Troubleshooting

| Problem | Fix |
|---------|-----|
| CORS error | Set CLIENT_URL on Render to exact Vercel URL, no trailing slash |
| Admin login broken | Verify ADMIN_PASSWORD on Render env vars |
| Blank page on Vercel | Check VITE_API_URL ends with /api |
| MongoDB error | Whitelist 0.0.0.0/0 in Atlas Network Access |
| Images broken | Check all 3 Cloudinary env vars on Render |
