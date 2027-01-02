При переносе коммиты повторяются по одному, и каждый может дать конфликт. Git останавливается:

```text
$ git rebase main
Auto-merging menu.txt
CONFLICT (content): Merge conflict in menu.txt
error: could not apply db95e32... Снизить цену
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
hint: You can instead skip this commit: run "git rebase --skip".
hint: To abort and get back to the state before "git rebase", run "git rebase --abort".
hint: Disable this message with "git config set advice.mergeConflict false"
Could not apply db95e32... # Снизить цену
$ git status
interactive rebase in progress; onto 1386cf1
Last command done (1 command done):
   pick db95e32 # Снизить цену
No commands remaining.
You are currently rebasing branch 'promo' on '1386cf1'.
  (fix conflicts and then run "git rebase --continue")
  (use "git rebase --skip" to skip this patch)
  (use "git rebase --abort" to check out the original branch)

Unmerged paths:
  (use "git restore --staged <file>..." to unstage)
  (use "git add <file>..." to mark resolution)
	both modified:   menu.txt

no changes added to commit (use "git add" and/or "git commit -a")
```

Исправьте файл, выполните `git add`, затем не `commit`, а `git rebase --continue`. Если ветка длинная, остановок может быть несколько.
