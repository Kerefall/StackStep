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
INSERT INTO owners VALUES (1, 'Ольга Ветрова', '900-11'), (2, 'Павел Зимин', '900-22');
INSERT INTO pets VALUES (1, 1, 'Барсик', 'кот'), (2, 2, 'Рекс', 'собака');
