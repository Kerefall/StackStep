CREATE VIEW pet_history AS
SELECT p.name AS pet, o.phone, s.visit_date, v.name AS vet, s.price
FROM visits s
JOIN pets p ON p.id = s.pet_id
JOIN owners o ON o.id = p.owner_id
JOIN vets v ON v.id = s.vet_id;
