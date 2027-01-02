SELECT substr(visit_date, 1, 7) AS month, COUNT(*) AS visits, SUM(price) AS revenue
FROM visits
GROUP BY month
ORDER BY month;
