Коммит в таком состоянии возможен, но на него не указывает ни одна ветка. Уйдёте — и он пропадёт из `git log`:

```text
$ echo "проба" > test.txt
$ git add test.txt
$ git commit -m "Попробовать идею"
[detached HEAD bd108b5] Попробовать идею
 1 file changed, 1 insertion(+)
 create mode 100644 test.txt
$ git switch main
Warning: you are leaving 1 commit behind, not connected to
any of your branches:

  bd108b5 Попробовать идею

If you want to keep it by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> bd108b5

Switched to branch 'main'
```

Git сам подсказывает решение: создать ветку с указанным хешем. Ещё проще сделать это до ухода: `git switch -c имя` прямо в отсоединённом состоянии.
