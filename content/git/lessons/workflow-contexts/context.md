Внутри процесса доступны **контексты** — наборы сведений. Обращаются к ним через `${{ }}`:

| Запись | Значение |
|---|---|
| `github.ref_name` | имя ветки или тега |
| `github.sha` | хеш коммита |
| `github.actor` | кто запустил |
| `github.event_name` | какое событие |
| `runner.os` | система машины |
| `steps.build.outputs.size` | результат шага с `id: build` |
| `needs.test.result` | итог другого задания |

Шаг передаёт значение дальше, записав его в специальный файл:

```text
- id: version
  run: echo "number=$(cat VERSION)" >> "$GITHUB_OUTPUT"
- run: echo "Собираем ${{ steps.version.outputs.number }}"
```
