-- Msj Course review databas schema 
--- Run with: npm run db:setup (drops, recreates, and seeds the database)

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS courses;

-- Courses offered at the university
CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_code TEXT NOT NULL UNIQUE COLLATE NOCASE,
    course_name TEXT NOT NULL,
    department TEXT NOT NULL
);

-- Student reviews of a course.
create table reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    student_name TEXT NOT NULL DEFAULT 'Anonymous',
    instructor TEXT,
    term_taken TEXT NOT NULL,
    rating INTEGER NOT NULL
        CHECK(rating BETWEEN 1 AND 5),
    difficulty INTEGER NOT NULL
        CHECK(difficulty BETWEEN 1 AND 10),
    weekly_hours REAL NOT NULL
        CHECK(weekly_hours BETWEEN 0 AND 168),
    comment TEXT NOT NULL
        CHECK(length(trim(comment)) > 0),
    owner_token_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    FOREIGN KEY (course_id) REFERENCES courses(id)
        ON DELETE CASCADE
);