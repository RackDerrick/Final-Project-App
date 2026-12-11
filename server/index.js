// express API server for MSJ course Reviews
// The Vue front end calls these /api routes, and each route reads or writes SQLite.
import 'dotenv/config'
import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import db from './db.js'
import { seedDatabase } from './seed.js'

// A fresh deploy has an empty database file: create the tables and sample data
const hasTables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'courses'").get()
if (!hasTables) seedDatabase()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.join(__dirname, '..', 'dist')

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

// ---- Edit Keys ----

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function tokenMatches(token, storedHash) {
  if (typeof token !== 'string' || !token) return false
  const a = Buffer.from(hashToken(token), 'hex')
  const b = Buffer.from(storedHash, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// Looks up a review and checks the edit key sent in the X-Edit-Token header.
// Sends an error response and returns null if the request isn't allowed.
function findOwnedReview(req, res) {
  const review = db.prepare('SELECT id, owner_token_hash FROM reviews WHERE id = ?').get(req.params.id)
  if (!review) {
    res.status(404).json({ error: 'Review not found.' })
    return null
  }
  if (!tokenMatches(req.get('X-Edit-Token'), review.owner_token_hash)) {
    res.status(403).json({ error: 'You can only change reviews that were posted from this browser.' })
    return null
  }
  return review
}

// ---------- Validation ----------

function isWholeNumberBetween(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max
}

const TERM_PATTERN = /^(Fall|Spring|Summer) (19|20)\d{2}$/

// Checks a review submitted by the browser. Returns a list of error messages
// and a cleaned-up version of the data.
function validateReview(body) {
  const errors = []
  const rating = Number(body.rating)
  const difficulty = Number(body.difficulty)
  const weeklyHours = Number(body.weekly_hours)
  const text = (value) => (typeof value === 'string' ? value.trim() : '')
  const comment = text(body.comment)
  const instructor = text(body.instructor)
  const termTaken = text(body.term_taken)
  const studentName = text(body.student_name)

  if (!isWholeNumberBetween(rating, 1, 5)) errors.push('Overall rating must be a whole number from 1 to 5.')
  if (!isWholeNumberBetween(difficulty, 1, 10)) errors.push('Difficulty must be a whole number from 1 to 10.')
  if (body.weekly_hours === '' || body.weekly_hours == null || !Number.isFinite(weeklyHours) || weeklyHours < 0 || weeklyHours > 168) {
    errors.push('Hours per week must be a number from 0 to 168.')
  }
  if (!TERM_PATTERN.test(termTaken)) errors.push('Term taken must look like "Fall 2025" (Fall, Spring, or Summer and a year).')
  if (comment.length < 10) errors.push('Your comment must be at least 10 characters.')
  if (comment.length > 2000) errors.push('Your comment must be 2000 characters or fewer.')
  if (instructor.length > 100) errors.push('Instructor name must be 100 characters or fewer.')
  if (studentName.length > 50) errors.push('Your name must be 50 characters or fewer.')

  return {
    errors,
    data: {
      rating,
      difficulty,
      weekly_hours: weeklyHours,
      comment,
      instructor: instructor || null,
      term_taken: termTaken,
      student_name: studentName || 'Anonymous'
    }
  }
}

// Review columns sent to the browser (never the owner_token_hash).
const REVIEW_SELECT = `
  SELECT r.id, r.course_id, r.student_name, r.instructor, r.term_taken,
         r.rating, r.difficulty, r.weekly_hours, r.comment, r.created_at, r.updated_at,
         c.course_code, c.course_name
  FROM reviews r
  JOIN courses c ON c.id = r.course_id
`

// ---------- Course routes ----------

// Search courses by code, name, or department. Includes average rating (JOIN + GROUP BY).
app.get('/api/courses', (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const department = typeof req.query.department === 'string' ? req.query.department.trim() : ''
  const like = `%${search}%`

  const courses = db
    .prepare(
      `SELECT c.id, c.course_code, c.course_name, c.department,
              COUNT(r.id) AS review_count,
              ROUND(AVG(r.rating), 1) AS avg_rating,
              ROUND(AVG(r.difficulty), 1) AS avg_difficulty,
              ROUND(AVG(r.weekly_hours), 1) AS avg_hours
       FROM courses c
       LEFT JOIN reviews r ON r.course_id = c.id
       WHERE (c.course_code LIKE ? OR c.course_name LIKE ? OR c.department LIKE ?)
         AND (? = '' OR c.department = ?)
       GROUP BY c.id
       ORDER BY c.course_code`
    )
    .all(like, like, like, department, department)

  res.json(courses)
})

app.get('/api/departments', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT department FROM courses ORDER BY department').all()
  res.json(rows.map((r) => r.department))
})

// One course plus all of its reviews.
app.get('/api/courses/:id', (req, res) => {
  const course = db
    .prepare(
      `SELECT c.id, c.course_code, c.course_name, c.department,
              COUNT(r.id) AS review_count,
              ROUND(AVG(r.rating), 1) AS avg_rating,
              ROUND(AVG(r.difficulty), 1) AS avg_difficulty,
              ROUND(AVG(r.weekly_hours), 1) AS avg_hours
       FROM courses c
       LEFT JOIN reviews r ON r.course_id = c.id
       WHERE c.id = ?
       GROUP BY c.id`
    )
    .get(req.params.id)

  if (!course) return res.status(404).json({ error: 'Course not found.' })

  const reviews = db.prepare(`${REVIEW_SELECT} WHERE r.course_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(req.params.id)
  res.json({ ...course, reviews })
})

// Add a course that is not listed yet.
app.post('/api/courses', (req, res) => {
  const code = typeof req.body.course_code === 'string' ? req.body.course_code.trim().toUpperCase().replace(/\s+/g, ' ') : ''
  const name = typeof req.body.course_name === 'string' ? req.body.course_name.trim() : ''
  const department = typeof req.body.department === 'string' ? req.body.department.trim() : ''

  const errors = []
  if (!/^[A-Z]{2,4} ?\d{3}[A-Z]?$/.test(code)) errors.push('Course code must look like "INF 255".')
  if (name.length < 3 || name.length > 100) errors.push('Course name must be 3-100 characters.')
  if (department.length < 2 || department.length > 60) errors.push('Department must be 2-60 characters.')
  if (errors.length) return res.status(400).json({ error: errors.join(' '), errors })

  const normalizedCode = code.replace(/^([A-Z]+) ?/, '$1 ')
  const existing = db.prepare('SELECT id FROM courses WHERE course_code = ?').get(normalizedCode)
  if (existing) return res.status(409).json({ error: `${normalizedCode} is already listed.`, id: existing.id })

  const result = db
    .prepare('INSERT INTO courses (course_code, course_name, department) VALUES (?, ?, ?)')
    .run(normalizedCode, name, department)
  res.status(201).json({ id: result.lastInsertRowid, course_code: normalizedCode, course_name: name, department })
})

// ---------- Review routes ----------

app.post('/api/reviews', (req, res) => {
  const courseId = Number(req.body.course_id)
  const course = Number.isInteger(courseId) ? db.prepare('SELECT id FROM courses WHERE id = ?').get(courseId) : null
  if (!course) return res.status(400).json({ error: 'Please choose a valid course.' })

  const { errors, data } = validateReview(req.body)
  if (errors.length) return res.status(400).json({ error: errors.join(' '), errors })

  const editToken = crypto.randomBytes(24).toString('hex')

  const result = db
    .prepare(
      `INSERT INTO reviews
         (course_id, student_name, instructor, term_taken, rating, difficulty, weekly_hours, comment, owner_token_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(courseId, data.student_name, data.instructor, data.term_taken,
      data.rating, data.difficulty, data.weekly_hours, data.comment, hashToken(editToken))

  const review = db.prepare(`${REVIEW_SELECT} WHERE r.id = ?`).get(result.lastInsertRowid)
  // The edit key is sent only once, right now. The browser saves it.
  res.status(201).json({ ...review, edit_token: editToken })
})

app.put('/api/reviews/:id', (req, res) => {
  if (!findOwnedReview(req, res)) return

  const { errors, data } = validateReview(req.body)
  if (errors.length) return res.status(400).json({ error: errors.join(' '), errors })

  db.prepare(
    `UPDATE reviews
     SET student_name = ?, instructor = ?, term_taken = ?, rating = ?, difficulty = ?,
         weekly_hours = ?, comment = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`
  ).run(data.student_name, data.instructor, data.term_taken, data.rating, data.difficulty,
    data.weekly_hours, data.comment, req.params.id)

  const review = db.prepare(`${REVIEW_SELECT} WHERE r.id = ?`).get(req.params.id)
  res.json(review)
})

app.delete('/api/reviews/:id', (req, res) => {
  if (!findOwnedReview(req, res)) return

  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id)
  res.json({ message: 'Review deleted.' })
})

// ---------- Errors ----------

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'That API route does not exist.' })
})

// ---------- Front end ----------
// In production, Express also serves the built Vue app (run "npm run build" first)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

// Bad JSON or unexpected errors return a message instead of crashing the server.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body was not valid JSON.' })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`)
})
