CREATE VIEW active_loans AS
SELECT due_on
FROM loans
WHERE returned_on IS NULL;
