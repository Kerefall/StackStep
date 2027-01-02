DELETE FROM loans;
DROP TABLE book_authors;
INSERT INTO loans (id, book_id, reader_id, loaned_on, due_on)
VALUES (1, 2, 3, '2024-09-02', '2024-09-23');
