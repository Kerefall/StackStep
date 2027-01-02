Идёт долгая сборка в ветке `feature`, а нужно срочно исправить `main`. Переключать ветку нельзя. `git worktree` создаёт ещё одну рабочую папку для того же репозитория:

```text
$ git worktree add ../cafe-hotfix -b hotfix main
Preparing worktree (new branch 'hotfix')
HEAD is now at 4064743 Создать сайт
$ git worktree list
/home/anna/cafe         4064743 [feature]
/home/anna/cafe-hotfix  4064743 [hotfix]
$ git worktree remove ../cafe-hotfix
```

История у папок общая: коммит, сделанный в одной, сразу виден в другой. Это быстрее второго клона и занимает меньше места.
