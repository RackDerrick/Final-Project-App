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


## AI disclosure

The AI tools that I used to help me create this website were Claude AI Assistant and Claude Code. 


I used them mostly to correct errors and make sure the server and client were communicating well, and I also used them to develop my CSS and the website's style. When I was stuck on a certain part of the development process, I asked AI what I should work on next. 


I made sure to manually check all the AI's decisions and code to ensure it worked with the rest of my code. One time, I had to edit the code after asking for help with the database schema; the keys were set up completely wrong, so I had to fix the primary and foreign keys. 