SELECT RANK() OVER (ORDER BY SUM(s.price) DESC) AS place, o.name,
       COUNT(*) AS pets, SUM(s.price) AS spent
FROM owners o
JOIN pets p ON p.owner_id = o.id
JOIN visits s ON s.pet_id = p.id
GROUP BY o.id
ORDER BY place, o.name;
