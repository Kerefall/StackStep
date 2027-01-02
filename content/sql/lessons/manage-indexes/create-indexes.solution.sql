CREATE INDEX idx_loans_reader ON loans (reader_id);
CREATE INDEX idx_loans_book ON loans (book_id);
CREATE UNIQUE INDEX idx_readers_email ON readers (email);
