SELECT v.name, COUNT(s.id) AS visits, COALESCE(SUM(s.price), 0) AS revenue
FROM vets v
LEFT JOIN visits s ON s.vet_id = v.id
GROUP BY v.id
ORDER BY revenue DESC, v.name;
