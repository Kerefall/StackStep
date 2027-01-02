CREATE VIEW pet_history AS
SELECT p.name AS pet, s.visit_date, s.price
FROM visits s
JOIN pets p ON p.id = s.pet_id;
