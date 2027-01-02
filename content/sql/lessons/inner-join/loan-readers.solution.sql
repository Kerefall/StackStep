SELECT loans.loaned_on, readers.name
FROM loans
JOIN readers ON readers.id = loans.reader_id;
