Коллега просит посмотреть его ветку. Скачайте данные и перейдите по имени:

```text
$ git fetch
From github.com:cafe-team/site
 * [new branch]      menu       -> origin/menu
$ git branch -r
  origin/HEAD -> origin/main
  origin/main
  origin/menu
$ git switch menu
Switched to a new branch 'menu'
branch 'menu' set up to track 'origin/menu'.
$ git branch -vv
  main dcd2903 [origin/main] Создать главную страницу
* menu 2291302 [origin/menu] Добавить меню
```

Локальной `menu` не было, но есть `origin/menu`. Git создал локальную ветку и связал их. `git branch -vv` показывает, кто что отслеживает.
