**Выражения** сравнивают значения и вызывают функции. Строки пишут в **одинарных** кавычках:

```text
- name: Опубликовать
  if: github.ref_name == 'main' && github.event_name == 'push'
  run: ./deploy.sh

- name: Сохранить журнал
  if: failure()
  run: cat error.log
```

Полезные функции:

| Функция | Что делает |
|---|---|
| `contains(a, b)`, `startsWith(a, b)` | проверка строки |
| `hashFiles('**/package-lock.json')` | хеш содержимого файлов |
| `success()`, `failure()`, `always()` | итог предыдущих шагов |
| `format('v{0}', x)` | сборка строки |

В `if` скобки `${{ }}` обычно можно не писать.
