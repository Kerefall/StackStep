`git clone` скачивает репозиторий целиком: файлы, все коммиты, ветки. И сразу настраивает `origin`:

```text
$ git clone git@github.com:cafe-team/site.git
Cloning into 'site'...
done.
$ cd site
$ git log --oneline
2291302 Добавить меню
dcd2903 Создать главную страницу
$ git status
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean
```

Папка получает имя репозитория. Другое имя можно дать вторым аргументом: `git clone адрес my-site`.

Не запускайте перед этим `git init`: клонирование само создаёт репозиторий. И не клонируйте внутрь другого репозитория.
