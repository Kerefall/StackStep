INSERT INTO owners (name, phone) VALUES ('Алла Нестерова', '900-55');

INSERT INTO pets (owner_id, name, species)
SELECT id, 'Тишка', 'кот' FROM owners WHERE phone = '900-55';
INSERT INTO pets (owner_id, name, species)
SELECT id, 'Пломбир', 'кролик' FROM owners WHERE phone = '900-55';

INSERT INTO visits (pet_id, vet_id, visit_date, price)
SELECT id, 1, '2026-12-20', 1200 FROM pets WHERE name = 'Тишка';
INSERT INTO visits (pet_id, vet_id, visit_date, price)
SELECT id, 1, '2026-12-20', 900 FROM pets WHERE name = 'Пломбир';
