Записи складываются стопкой, новая получает номер 0:

```text
$ git stash list
stash@{0}: On main: новый телефон
stash@{1}: On main: новая цена
$ git stash show -p stash@{1}
diff --git a/menu.txt b/menu.txt
index 1b9cbcb..4d4c6a1 100644
--- a/menu.txt
+++ b/menu.txt
@@ -1 +1 @@
-кофе 150
+кофе 180
$ git stash apply stash@{1}
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   menu.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

| Команда | Что делает |
|---|---|
| `git stash apply` | возвращает правки, запись остаётся |
| `git stash pop` | возвращает и удаляет запись |
| `git stash drop stash@{1}` | удаляет одну запись |
| `git stash clear` | удаляет все, без подтверждения |
