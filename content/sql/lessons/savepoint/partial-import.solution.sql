BEGIN;
INSERT INTO readers (id, name, joined_on)
VALUES (7, 'Ульяна Громова', '2024-05-01');
SAVEPOINT before_loan;
INSERT INTO loans (id, book_id, reader_id, loaned_on, due_on)
VALUES (20, 6, 7, '2024-05-01', '2024-05-22');
ROLLBACK TO before_loan;
COMMIT;
