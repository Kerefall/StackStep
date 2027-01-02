Заголовок PR, имя ветки, текст issue пишет посторонний. Если вставить их прямо в `run`, текст станет частью команды:

```text
# опасно
- run: echo "${{ github.event.pull_request.title }}"

# безопасно
- run: echo "$TITLE"
  env:
    TITLE: ${{ github.event.pull_request.title }}
```

В первом случае заголовок вида `"; curl … | sh; "` выполнится. Во втором остаётся обычным текстом в переменной.
