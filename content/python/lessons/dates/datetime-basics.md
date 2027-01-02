Хранить дату строкой неудобно: сколько дней между `28.02` и `01.03`? Модуль `datetime` умеет считать:

```python
from datetime import date, datetime, timedelta

start = date(2024, 2, 28)
print(start + timedelta(days=2))
print((date(2024, 12, 31) - start).days)

moment = datetime.strptime("05.11.2025 18:30", "%d.%m.%Y %H:%M")
print(moment.strftime("%Y-%m-%d"))
print(moment.weekday())
```

Вывод:

```text
2024-03-01
307
2025-11-05
2
```

- `timedelta` — промежуток времени, его прибавляют к дате;
- `strptime` **разбирает** строку по шаблону, `strftime` **форматирует** дату в строку;
- `weekday()` возвращает день недели: 0 — понедельник, 6 — воскресенье.

Если строка не подходит под шаблон, `strptime` вызовет `ValueError`. То же при невозможной дате вроде 30 февраля.

Текущий момент даёт `datetime.now()`. Для серверов берите время с часовым поясом: `datetime.now(timezone.utc)`, иначе разные компьютеры запишут разное.
