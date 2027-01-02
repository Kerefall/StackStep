Напишите функцию `make_url(host, *parts, **params)`. Части пути соединяются через `/`. Если есть параметры, после `?` идут пары `ключ=значение` через `&` в порядке передачи.

```text
make_url("site.ru")                                →  'site.ru'
make_url("site.ru", "books", "12")                 →  'site.ru/books/12'
make_url("site.ru", "search", q="python", page=2)  →  'site.ru/search?q=python&page=2'
```
