# Final-Project-App
MSJ Course Reviews: a Vue + Express + SQLite app for reviewing courses.

## Run locally
```
npm install
npm run dev        # API on :3000, site on Vite's dev server
npm run db:setup   # optional: reset the database to the sample data
```

## Deploy
Use a Node host that keeps files on disk (e.g. Render, Railway, a VPS):

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Node version:** 22.18+ or 24.12+

Express serves both the API and the built site from `dist/`. The host's `PORT`
variable is used automatically. If the database is empty, the tables and sample
data are created on first start. Set `DB_PATH` to put the database on a
persistent disk so reviews survive redeploys.
