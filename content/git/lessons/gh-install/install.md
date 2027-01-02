**GitHub CLI** (`gh`) делает из терминала то, за чем обычно идут на сайт: создаёт репозитории, PR, issue, смотрит проверки. Git она не заменяет: коммиты и ветки по-прежнему за `git`.

```text
winget install --id GitHub.cli    # Windows
brew install gh                   # macOS
```

Для Linux инструкция под ваш дистрибутив есть на `cli.github.com`.

Затем войдите:

```text
gh auth login
gh auth status
```

Программа спросит, как работать с Git (HTTPS или SSH), и откроет браузер для подтверждения. При выборе HTTPS она сможет передавать вход и самому Git, отдельный токен создавать не придётся.

Справка: `gh help` и `gh pr --help`. Выход на чужом компьютере: `gh auth logout`.
