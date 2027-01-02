```text
gh issue create --title "Не работает поиск" --body "Шаги: ..." --label bug
gh issue list --label bug --assignee @me
gh issue view 42 --comments
gh issue comment 42 --body "Повторил на версии 2.4"
gh issue close 42 --reason completed
gh issue develop 42 --checkout
```

Последняя команда создаёт ветку, связанную с задачей, и переходит в неё. `@me` — это вы.
