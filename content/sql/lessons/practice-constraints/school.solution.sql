CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats > 0)
);

CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id),
  grade INTEGER CHECK (grade BETWEEN 1 AND 5),
  PRIMARY KEY (student_id, course_id)
);
