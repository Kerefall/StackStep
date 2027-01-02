Дайте `git diff` две ревизии, и он покажет, как перейти от первой ко второй:

```text
$ git diff HEAD~3 HEAD -- menu.txt
diff --git a/menu.txt b/menu.txt
index 1b9cbcb..4d4c6a1 100644
--- a/menu.txt
+++ b/menu.txt
@@ -1 +1 @@
-кофе 150
+кофе 180
```

Промежуточные значения не видны: сравниваются два снимка, а не список правок. Порядок важен. Если поменять ревизии местами, плюсы станут минусами.

Для обзора есть короткие формы:

```text
$ git diff --stat HEAD~2 HEAD
 index.html | 1 +
 menu.txt   | 2 +-
 2 files changed, 2 insertions(+), 1 deletion(-)
$ git diff --name-only HEAD~2 HEAD
index.html
menu.txt
```

Запись `HEAD~2..HEAD` для `git diff` означает то же самое.
