Git сравнивает обе ветки с общим предком. Если место менялось только с одной стороны, он берёт изменённый вариант. Если по-разному с обеих, правильного ответа он не знает и спрашивает вас. Это **конфликт**.

```text
$ git merge promo
Auto-merging menu.txt
CONFLICT (content): Merge conflict in menu.txt
Automatic merge failed; fix conflicts and then commit the result.
$ git status
On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
	both modified:   menu.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

Ничего не сломалось. Слияние приостановлено: бесспорные файлы уже в индексе, спорный ждёт решения.
