-- Счётчики ограничения запросов. key — SHA-256 от имени лимита и IP или email.
CREATE TABLE rate_limits (
    key      bytea PRIMARY KEY,
    hits     integer NOT NULL,
    reset_at timestamptz NOT NULL
);
CREATE INDEX rate_limits_reset_at ON rate_limits (reset_at);
