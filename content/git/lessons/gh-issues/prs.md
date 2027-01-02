```text
gh pr create --fill
gh pr status
gh pr checkout 57
gh pr checks
gh pr review 57 --approve
gh pr merge 57 --squash --delete-branch
```

`--fill` берёт заголовок и описание из коммитов. `gh pr checkout` удобен для проверки чужого кода: скачает ветку, даже если она в форке.

Почти у всех команд есть `--json` и `--jq`, чтобы использовать вывод в сценариях. В GitHub Actions `gh` уже установлена, нужно только передать токен в переменной `GH_TOKEN`.
