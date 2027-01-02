-- Ветеринарная клиника. Все данные вымышлены.
CREATE TABLE owners (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE
);
CREATE TABLE pets (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES owners(id),
  name TEXT NOT NULL,
  species TEXT NOT NULL
);
CREATE TABLE vets (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL
);
CREATE TABLE visits (
  id INTEGER PRIMARY KEY,
  pet_id INTEGER NOT NULL REFERENCES pets(id),
  vet_id INTEGER NOT NULL REFERENCES vets(id),
  visit_date TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  UNIQUE (pet_id, vet_id, visit_date)
);
INSERT INTO owners VALUES
  (1, 'Ольга Ветрова', '900-11'),
  (2, 'Павел Зимин', '900-22'),
  (3, 'Рита Соколова', '900-33'),
  (4, 'Семён Грачёв', '900-44');
INSERT INTO pets VALUES
  (1, 1, 'Барсик', 'кот'),
  (2, 1, 'Муха', 'собака'),
  (3, 2, 'Рекс', 'собака'),
  (4, 3, 'Кеша', 'попугай'),
  (5, 3, 'Соня', 'кот'),
  (6, 4, 'Шуруп', 'хомяк');
INSERT INTO vets VALUES
  (1, 'Инна Лапина', 'терапевт'),
  (2, 'Олег Шубин', 'хирург'),
  (3, 'Дина Пухова', 'орнитолог'),
  (4, 'Марат Усов', 'стоматолог');
INSERT INTO visits VALUES
  (1,  1, 1, '2026-09-03', 1200),
  (2,  3, 1, '2026-09-10', 1500),
  (3,  3, 2, '2026-09-18', 7400),
  (4,  4, 3, '2026-10-02', 900),
  (5,  1, 1, '2026-10-07', 800),
  (6,  2, 1, '2026-10-15', 1200),
  (7,  3, 2, '2026-10-29', 2100),
  (8,  5, 1, '2026-11-05', 1200),
  (9,  4, 3, '2026-11-12', 1100),
  (10, 1, 2, '2026-11-20', 5300),
  (11, 2, 1, '2026-12-01', 800),
  (12, 5, 1, '2026-12-14', 1700);
INSERT INTO pets VALUES (7, 2, 'Гром', 'собака');
INSERT INTO owners VALUES (5, 'Тая Белкина', '900-55');
