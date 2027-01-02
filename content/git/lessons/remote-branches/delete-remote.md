Локальная и серверная ветки удаляются раздельно:

```text
$ git push origin --delete menu
To github.com:cafe-team/site.git
 - [deleted]         menu
$ git branch -D menu
Deleted branch menu (was 2291302).
```

Переименовать ветку на сервере напрямую через Git нельзя. Отправляют новое имя и удаляют старое:

```text
git branch -m old-name new-name
git push -u origin new-name
git push origin --delete old-name
```

На GitHub переименовать ветку можно в списке веток: сайт сам перенесёт открытые pull request.
