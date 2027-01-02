CREATE TABLE raw_visits (visited_on TEXT, phone TEXT, name TEXT, city TEXT);
INSERT INTO raw_visits VALUES
  ('2024-05-01', '100', 'Анна', 'Москва'),
  ('2024-05-02', '200', 'Борис', 'Казань'),
  ('2024-05-07', '100', 'Анна', 'Москва');

CREATE TABLE clients (
  phone TEXT PRIMARY KEY,
  name TEXT,
  city TEXT
);
INSERT INTO clients (phone, name, city)
SELECT DISTINCT phone, name, city
FROM raw_visits;

CREATE TABLE visits (
  visited_on TEXT,
  phone TEXT REFERENCES clients(phone)
);
INSERT INTO visits (visited_on, phone)
SELECT visited_on, phone
FROM raw_visits;
