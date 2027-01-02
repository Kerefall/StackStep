WITH numbered AS (
  SELECT pet_id, vet_id, visit_date, price,
         ROW_NUMBER() OVER (PARTITION BY pet_id ORDER BY visit_date DESC) AS n
  FROM visits
)
SELECT p.name, s.visit_date, v.name, s.price
FROM numbered s
JOIN pets p ON p.id = s.pet_id
JOIN vets v ON v.id = s.vet_id
WHERE s.n = 1
ORDER BY p.name;
