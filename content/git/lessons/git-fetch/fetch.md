`git fetch` скачивает новые коммиты и обновляет **ветки слежения** вроде `origin/main`. Ваша `main` и файлы остаются прежними:

```text
$ git fetch
From github.com:cafe-team/site
   dcd2903..d94d15f  main       -> origin/main
$ git status
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean
$ git log --oneline main..origin/main
d94d15f Добавить меню
```

`origin/main` — это ваша запись о том, где была `main` на сервере при последней связи. Сама она не обновляется: без `fetch` сообщение «up to date» может быть устаревшим.
