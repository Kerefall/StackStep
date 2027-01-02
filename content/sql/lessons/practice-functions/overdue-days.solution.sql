SELECT id,
       STRFTIME('%Y-%m', returned_on),
       CAST(JULIANDAY(returned_on) - JULIANDAY(due_on) AS INTEGER) AS days_late
FROM loans
WHERE returned_on > due_on
ORDER BY days_late DESC;
