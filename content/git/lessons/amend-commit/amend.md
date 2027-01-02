Последний коммит можно доделать:

```text
$ git log --oneline -1
a230170 Добвить меню
$ git add style.css
$ git commit --amend -m "Добавить меню и стили"
[main 6a4991e] Добавить меню и стили
 Date: Mon Mar 2 10:21:00 2026 +0300
 2 files changed, 2 insertions(+)
 create mode 100644 menu.html
 create mode 100644 style.css
$ git log --oneline
6a4991e Добавить меню и стили
dcd2903 Создать главную страницу
```

Всё, что лежит в индексе, добавится к коммиту. Если сообщение менять не нужно, возьмите `--no-edit`.
