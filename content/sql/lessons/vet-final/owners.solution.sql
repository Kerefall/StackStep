SELECT RANK() OVER (ORDER BY COALESCE(SUM(s.price), 0) DESC) AS place, o.name,
       COUNT(DISTINCT p.id) AS pets, COALESCE(SUM(s.price), 0) AS spent
FROM owners o
LEFT JOIN pets p ON p.owner_id = o.id
LEFT JOIN visits s ON s.pet_id = p.id
GROUP BY o.id
ORDER BY place, o.name;
