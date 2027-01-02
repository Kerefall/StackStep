Если правки не мешают переходу, Git перенесёт их с вами. Если файл в другой ветке отличается, переход остановится, чтобы ничего не затереть:

```text
$ echo "Кафе «Лист»" > index.html
$ git switch menu
error: Your local changes to the following files would be overwritten by checkout:
	index.html
Please commit your changes or stash them before you switch branches.
Aborting
```

Сделайте коммит или уберите правки во временное хранилище (`git stash`, до него дойдём позже).
