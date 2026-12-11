# Final-Project-App
MSJ Course Reviews: a Vue + Express + SQLite app for reviewing courses.


## About my APP

This app was created for MSJ students who want to make informed decisions about their classes. Students can search for courses, explore past reviews, and learn from the experiences of their peers. After taking a class, they can also write and share their own reviews, helping future students understand what to expect. By bringing course information and student perspectives together in one place, the app makes it easier for the MSJ community to discover classes and exchange helpful feedback.



## How to Setup 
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


