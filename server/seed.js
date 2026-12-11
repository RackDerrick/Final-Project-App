// Creates the tables from schema.sql and fills them with sample data.
// Run with: npm run db:setup
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'
import db, { DB_PATH } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8')

// Sample courses (example data for the demo, not an official catalog)
const courses = [
  ['INF 120', 'Introduction to Computing', 'Informatics'],
  ['INF 255', 'Web Application Development', 'Informatics'],
  ['INF 310', 'Database Design', 'Informatics'],
  ['BIO 110', 'General Biology I', 'Biology'],
  ['BIO 210', 'Anatomy and Physiology I', 'Biology'],
  ['CHE 111', 'General Chemistry I', 'Chemistry'],
  ['ENG 101', 'College Writing', 'English'],
  ['ENG 210', 'American Literature', 'English'],
  ['MTH 151', 'Calculus I', 'Mathematics'],
  ['MTH 201', 'Statistics', 'Mathematics'],
  ['PSY 101', 'Introduction to Psychology', 'Psychology'],
  ['HIS 105', 'World History', 'History'],
  ['NUR 220', 'Health Assessment', 'Nursing'],
  ['BUS 230', 'Principles of Marketing', 'Business'],
  ['ART 120', 'Drawing I', 'Art and Design'],
  ['REL 200', 'World Religions', 'Religious Studies']
]

// [course_code, student_name, instructor, term, rating, difficulty, hours, comment]
const reviews = [
  ['INF 255', 'Jordan', 'Prof. Smith', 'Fall 2025', 5, 6, 6, 'Building a full app with Vue and Express was hard at first, but it all came together. Start the final project early.'],
  ['INF 255', 'Anonymous', 'Prof. Smith', 'Spring 2025', 4, 7, 8, 'Lots of new tools every week. Office hours helped a lot with debugging.'],
  ['INF 120', 'Casey', null, 'Fall 2024', 4, 3, 3, 'Good intro if you have never coded. Labs are short and the quizzes are fair.'],
  ['MTH 151', 'Jordan', 'Dr. Lee', 'Spring 2024', 3, 8, 9, 'Homework every night. Go to the tutoring center before exams.'],
  ['MTH 151', 'Anonymous', 'Dr. Lee', 'Fall 2024', 4, 7, 7, 'Tough but the professor explains things clearly. Practice problems are the key.'],
  ['ENG 101', 'Taylor', null, 'Fall 2023', 5, 3, 4, 'Small class and lots of feedback on essays. My writing improved a lot.'],
  ['BIO 110', 'Casey', 'Dr. Patel', 'Spring 2025', 4, 6, 6, 'Lab reports take time. Lectures are interesting and the exams match the study guides.'],
  ['PSY 101', 'Anonymous', null, 'Fall 2023', 5, 2, 3, 'Easy to follow and very interesting. Readings are short.'],
  ['CHE 111', 'Taylor', 'Dr. Brown', 'Fall 2024', 2, 9, 10, 'Very fast pace. Form a study group in the first week.']
]

// Drops, recreates, and fills the tables.
export function seedDatabase() {
  db.exec(schema)

  const insertCourse = db.prepare(
    'INSERT INTO courses (course_code, course_name, department) VALUES (?, ?, ?)'
  )
  const insertReview = db.prepare(`
    INSERT INTO reviews
      (course_id, student_name, instructor, term_taken, rating, difficulty, weekly_hours, comment, owner_token_hash)
    VALUES
      ((SELECT id FROM courses WHERE course_code = ?), ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const seed = db.transaction(() => {
    for (const c of courses) insertCourse.run(...c)
    // Sample reviews get a random edit key that nobody knows, so they can't be edited
    for (const r of reviews) {
      const hash = crypto.createHash('sha256').update(crypto.randomBytes(32)).digest('hex')
      insertReview.run(...r, hash)
    }
  })
  seed()

  console.log(`Database ready at ${DB_PATH}`)
  console.log(`  ${courses.length} courses, ${reviews.length} reviews`)
}

// Run directly (npm run db:setup) to reset the database
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedDatabase()
}
