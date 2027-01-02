-- Интернет-магазин товаров для дома. Все данные вымышлены.
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  city TEXT,
  registered_at TEXT NOT NULL,
  referred_by INTEGER REFERENCES customers(id)
);
INSERT INTO customers VALUES
  (1,  'Анна Крылова',     'anna@example.com',   'Москва',      '2023-02-10', NULL),
  (2,  'Борис Ланской',    'boris@example.com',  'Казань',      '2023-03-05', 1),
  (3,  'Вера Мохова',      NULL,                 'Москва',      '2023-03-05', 1),
  (4,  'Глеб Осин',        'gleb@example.org',   NULL,          '2023-06-18', NULL),
  (5,  'Дарья Пескова',    'dasha@example.com',  'Самара',      '2023-07-01', 2),
  (6,  'Егор Рябинин',     'egor@example.net',   'Казань',      '2023-09-21', NULL),
  (7,  'Анна Крылова',     'krylova@example.org','Тверь',       '2023-11-02', NULL),
  (8,  'Жанна Седова',     NULL,                 NULL,          '2024-01-15', 5),
  (9,  'Игорь Тихонов',    'igor@example.com',   'Москва',      '2024-01-15', 2),
  (10, 'Кира Уварова',     'kira@example.com',   'Самара',      '2024-02-29', NULL),
  (11, 'Лев Фомин',        'lev@example.net',    'Новосибирск', '2024-04-08', 9),
  (12, 'Мария Хомутова',   'maria@example.com',  'Москва',      '2024-05-30', NULL);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id INTEGER REFERENCES categories(id)
);
INSERT INTO categories VALUES
  (1, 'Кухня',          NULL),
  (2, 'Посуда',         1),
  (3, 'Техника',        1),
  (4, 'Чайники',        3),
  (5, 'Спальня',        NULL),
  (6, 'Постельное бельё', 5),
  (7, 'Освещение',      NULL),
  (8, 'Сад',            NULL);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  weight_g INTEGER
);
INSERT INTO products VALUES
  (1,  'Кружка «Север»',         2,    450,  120, 310),
  (2,  'Тарелка глубокая',       2,    390,  80,  420),
  (3,  'Сковорода 26 см',        2,    2490, 15,  1350),
  (4,  'Чайник электрический',   4,    3200, 12,  1100),
  (5,  'Чайник со свистком',     4,    1890, 0,   900),
  (6,  'Блендер',                3,    4590, 7,   1800),
  (7,  'Комплект белья «Лён»',   6,    5200, 9,   2100),
  (8,  'Наволочка',              6,    450,  60,  NULL),
  (9,  'Лампа настольная',       7,    2490, 20,  950),
  (10, 'Гирлянда 10 м',          7,    990,  0,   240),
  (11, 'Торшер',                 7,    6900, 3,   4200),
  (12, 'Подарочная карта',       NULL, 1000, 500, NULL),
  (13, 'Тостер',                 3,    2490, 11,  1400),
  (14, 'Кружка «Юг»',            2,    690,  25,  330);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  delivered_at TEXT,
  promo_code TEXT
);
INSERT INTO orders VALUES
  (101, 1,  'delivered', '2024-01-12', '2024-01-15', NULL),
  (102, 2,  'delivered', '2024-01-20', '2024-01-27', 'WINTER'),
  (103, 1,  'delivered', '2024-02-03', '2024-02-05', NULL),
  (104, 3,  'cancelled', '2024-02-14', NULL,         'LOVE14'),
  (105, 5,  'delivered', '2024-02-14', '2024-02-19', 'LOVE14'),
  (106, 6,  'delivered', '2024-03-02', '2024-03-06', NULL),
  (107, 2,  'delivered', '2024-03-08', '2024-03-12', 'SPRING'),
  (108, 9,  'delivered', '2024-03-08', '2024-03-11', NULL),
  (109, 1,  'cancelled', '2024-03-25', NULL,         NULL),
  (110, 4,  'delivered', '2024-04-01', '2024-04-09', NULL),
  (111, 10, 'delivered', '2024-04-17', '2024-04-20', 'SPRING'),
  (112, 5,  'delivered', '2024-05-02', '2024-05-06', NULL),
  (113, 9,  'delivered', '2024-05-02', '2024-05-04', NULL),
  (114, 1,  'delivered', '2024-05-30', '2024-06-02', NULL),
  (115, 3,  'shipped',   '2024-06-10', NULL,         NULL),
  (116, 12, 'shipped',   '2024-06-11', NULL,         'SUMMER'),
  (117, 2,  'new',       '2024-06-14', NULL,         NULL),
  (118, 6,  'new',       '2024-06-14', NULL,         'SUMMER');

-- price — цена товара на момент заказа, она может отличаться от текущей
CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_items VALUES
  (101, 1,  2, 400),
  (101, 4,  1, 2990),
  (102, 7,  1, 4900),
  (102, 8,  2, 450),
  (103, 9,  1, 2490),
  (104, 10, 3, 890),
  (105, 1,  6, 400),
  (105, 2,  6, 350),
  (106, 6,  1, 4590),
  (107, 3,  1, 2290),
  (107, 1,  1, 450),
  (108, 4,  1, 3200),
  (108, 2,  4, 370),
  (109, 11, 1, 6900),
  (110, 5,  1, 1890),
  (111, 7,  1, 5200),
  (111, 9,  2, 2490),
  (112, 13, 1, 2490),
  (113, 1,  4, 450),
  (113, 3,  1, 2490),
  (114, 6,  1, 4590),
  (114, 2,  2, 390),
  (115, 9,  1, 2490),
  (116, 12, 3, 1000),
  (117, 4,  1, 3200),
  (117, 8,  4, 450),
  (118, 1,  2, 450);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  manager_id INTEGER REFERENCES employees(id),
  salary INTEGER NOT NULL,
  hired_at TEXT NOT NULL
);
INSERT INTO employees VALUES
  (1,  'Ольга Вяземская',  'Дирекция', NULL, 320000, '2019-04-01'),
  (2,  'Павел Громов',     'Продажи',  1,    210000, '2019-09-16'),
  (3,  'Рита Дольская',    'Склад',    1,    180000, '2020-02-03'),
  (4,  'Семён Ежов',       'Продажи',  2,    120000, '2021-05-24'),
  (5,  'Таисия Зимина',    'Продажи',  2,    120000, '2022-01-10'),
  (6,  'Устин Ильин',      'Склад',    3,    97500,  '2020-11-30'),
  (7,  'Фаина Котова',     'Склад',    3,    190000, '2021-08-02'),
  (8,  'Харитон Лугов',    'Продажи',  4,    82500,  '2023-03-13'),
  (9,  'Эмма Маркова',     'ИТ',       1,    250000, '2021-01-18'),
  (10, 'Юрий Носов',       'ИТ',       9,    260000, '2022-06-06');
