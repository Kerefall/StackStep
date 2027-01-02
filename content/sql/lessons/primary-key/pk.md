**Ограничение** — правило, которое база проверяет при каждой записи. Нарушение отменяет команду, и неверные данные не попадут в таблицу ни из приложения, ни из ручного запроса.

Первичный ключ однозначно определяет строку: он уникален и не бывает пустым. Он может состоять из **нескольких** столбцов:

```sql
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO enrollments VALUES (1, 10), (1, 11), (2, 10);
INSERT INTO enrollments VALUES (1, 10);
```

```text
UNIQUE constraint failed: enrollments.student_id, enrollments.course_id
```

Уникальной должна быть **пара**. Студент 1 записан на два курса, но записаться на курс 10 дважды не может.

Ключ без смысла, как `id`, надёжнее осмысленного. Почта и паспорт меняются, а на ключ ссылаются другие таблицы.
