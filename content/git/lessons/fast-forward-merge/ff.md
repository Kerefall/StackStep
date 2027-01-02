Слияние переносит работу из одной ветки в другую. Правило простое: **перейдите туда, куда вливаете**, и назовите ветку, которую вливаете.

Если в `main` с момента создания ветки ничего не произошло, сливать по сути нечего. Git передвигает `main` вперёд. Это **перемотка** (fast-forward):

```text
$ git switch main
Switched to branch 'main'
$ git merge menu
Updating dcd2903..f2c259e
Fast-forward
 menu.html | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 menu.html
$ git log --oneline --graph
* f2c259e Дополнить меню
* 2291302 Добавить меню
* dcd2903 Создать главную страницу
```

Новых коммитов не появилось, история осталась прямой линией.

```text
до:     A(main) - B - C(menu)
после:  A - B - C(main, menu)
```
