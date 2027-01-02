SELECT id, returned_on
FROM loans
WHERE returned_on > due_on;
