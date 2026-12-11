// Opens the SQLite database file that every route shares.
import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'course-reviews.db')

const db = new Database(DB_PATH)
db.pragma('foreign_keys = ON')

export default db
