SELECT v.name, COUNT(*) AS visits, SUM(s.price) AS revenue
FROM vets v
JOIN visits s ON s.vet_id = v.id
GROUP BY v.id
ORDER BY revenue DESC, v.name;
