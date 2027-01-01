CREATE TABLE users (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email          text NOT NULL UNIQUE CHECK (email = lower(email)),
    name           text NOT NULL,
    password_hash  text NOT NULL,
    role           text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    created_at     timestamptz NOT NULL DEFAULT now(),
    last_active_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY,
    user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_id ON sessions (user_id);
CREATE INDEX sessions_expires_at ON sessions (expires_at);

CREATE TABLE password_resets (
    token_hash bytea PRIMARY KEY,
    user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);
CREATE INDEX password_resets_user_id ON password_resets (user_id);

-- content_slug связывает курс с файлами и не меняется при переименовании в админке.
CREATE TABLE courses (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug         text NOT NULL UNIQUE,
    title        text NOT NULL,
    description  text NOT NULL DEFAULT '',
    language     text NOT NULL CHECK (language IN ('go', 'js', 'sql', 'git', 'python', 'react', 'csharp')),
    level        text NOT NULL DEFAULT '',
    position     integer NOT NULL,
    published    boolean NOT NULL DEFAULT false,
    edited       boolean NOT NULL DEFAULT false,
    content_slug text UNIQUE,
    content_hash text
);

CREATE TABLE deleted_content (
    content_slug text PRIMARY KEY,
    deleted_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE modules (
    id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id bigint NOT NULL REFERENCES courses ON DELETE CASCADE,
    slug      text NOT NULL,
    title     text NOT NULL,
    position  integer NOT NULL,
    UNIQUE (course_id, slug),
    UNIQUE (id, course_id)
);

CREATE TABLE lessons (
    id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id bigint NOT NULL,
    module_id bigint NOT NULL,
    slug      text NOT NULL,
    title     text NOT NULL,
    summary   text NOT NULL DEFAULT '',
    minutes   integer NOT NULL CHECK (minutes > 0),
    position  integer NOT NULL,
    UNIQUE (course_id, slug),
    FOREIGN KEY (module_id, course_id) REFERENCES modules (id, course_id) ON DELETE CASCADE
);
CREATE INDEX lessons_module_id ON lessons (module_id);

CREATE TABLE steps (
    id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lesson_id bigint NOT NULL REFERENCES lessons ON DELETE CASCADE,
    key       text NOT NULL,
    type      text NOT NULL CHECK (type IN ('theory', 'quiz', 'code')),
    title     text NOT NULL,
    data      jsonb NOT NULL,
    position  integer NOT NULL,
    UNIQUE (lesson_id, key)
);

-- Без FK на шаг: прогресс переживает обновление контента.
CREATE TABLE progress (
    user_id         bigint NOT NULL REFERENCES users ON DELETE CASCADE,
    course_slug     text NOT NULL,
    lesson_slug     text NOT NULL,
    step_key        text NOT NULL,
    completed       boolean NOT NULL DEFAULT false,
    code            text,
    code_updated_at timestamptz,
    updated_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, course_slug, lesson_slug, step_key)
);
CREATE INDEX progress_course_slug ON progress (course_slug, lesson_slug);
