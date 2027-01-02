Конфликт оказался больше, чем вы ожидали, или вы влили не ту ветку? Пока слияние не завершено, его можно отменить:

```text
$ git merge promo
Auto-merging menu.txt
CONFLICT (content): Merge conflict in menu.txt
Automatic merge failed; fix conflicts and then commit the result.
$ git merge --abort
$ git status
On branch main
nothing to commit, working tree clean
$ cat menu.txt
кофе 180
```

Ветка и файлы вернулись к состоянию до слияния. Вливаемая ветка тоже цела.

Перед слиянием сделайте коммит: если в рабочей папке были несохранённые правки, `--abort` не всегда сможет их восстановить.

У других операций, которые умеют останавливаться, такой же выход: `git rebase --abort`, `git cherry-pick --abort`, `git revert --abort`.
