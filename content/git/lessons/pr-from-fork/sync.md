Перед новой задачей обновите `main` из исходного проекта:

```text
git switch main
git fetch upstream
git merge --ff-only upstream/main
git push
```

Если `--ff-only` откажется, значит, вы делали коммиты в `main` своего форка. Поэтому работайте только в ветках: `main` останется точной копией исходной.
