SELECT p.name, s.visit_date, v.name, s.price
FROM visits s
JOIN pets p ON p.id = s.pet_id
JOIN vets v ON v.id = s.vet_id
ORDER BY p.name;
