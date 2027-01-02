Допишите `BookingRouter.Handle`. Правила для параметров списка:

- `room`, `day`, `page`, `size` берите из `QueryString.Parse`;
- нет `page` или `size`, либо это не число — передайте 0, `List` сам подставит обычные значения;
- `day` задаётся как `2027-03-10`; другой вид — 400 с кодом `bad_query`.

Методы: `api.List`, `api.Post`, `api.Get`, `api.Delete`.
