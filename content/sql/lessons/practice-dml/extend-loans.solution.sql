UPDATE loans
SET due_on = DATE(due_on, '+14 days')
WHERE returned_on IS NULL
  AND loaned_on >= '2024-03-01';
