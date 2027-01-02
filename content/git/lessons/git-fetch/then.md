Скачанное можно спокойно изучить: `git diff main...origin/main`. Когда готовы принять, слейте обычной командой:

```text
$ git merge origin/main
Updating dcd2903..d94d15f
Fast-forward
 menu.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 menu.html
```

`fetch` безопасен в любой момент, даже если у вас незаконченная работа. Поэтому с него удобно начинать день.

Если на сервере удаляют ветки, ваши `origin/…` сами не исчезнут. Их убирает `git fetch --prune`.
